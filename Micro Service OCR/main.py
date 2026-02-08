"""
Microservice OCR pour reconnaissance de plaques d'immatriculation
Expose une API REST via FastAPI
"""

import os
import sys
import logging
import time
import json
from datetime import datetime
from typing import Dict, List, Any, Optional
from pathlib import Path

# FastAPI
from fastapi import FastAPI, UploadFile, File, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

# OCR & Image Processing
import easyocr
import cv2
import numpy as np
from PIL import Image
import io

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('ocr_service.log')
    ]
)
logger = logging.getLogger(__name__)

# Création de l'application FastAPI
app = FastAPI(
    title="ParkWise OCR Microservice",
    description="Service de reconnaissance de plaques d'immatriculation pour système de parking intelligent",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8085",  # Spring Boot
        "http://localhost:3000",  # React Frontend
        "http://localhost:5173",  # Vite/React
        "http://localhost:8000",  # Autres services
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Variables globales
reader = None
MODEL_LOADED = False
SERVICE_START_TIME = datetime.now()

# Créer le dossier pour les modèles
MODELS_DIR = Path("./models")
MODELS_DIR.mkdir(exist_ok=True)

# Créer le dossier pour les logs d'images
IMAGE_LOG_DIR = Path("./image_logs")
IMAGE_LOG_DIR.mkdir(exist_ok=True)


@app.on_event("startup")
async def startup_event():
    """Initialisation au démarrage du service"""
    global reader, MODEL_LOADED

    logger.info("=" * 60)
    logger.info("Démarrage du microservice OCR ParkWise")
    logger.info("=" * 60)

    try:
        logger.info("Chargement du modèle EasyOCR...")

        # Options pour réduire l'utilisation mémoire
        reader = easyocr.Reader(
            lang_list=['en', 'fr'],  # Anglais et Français
            gpu=False,  # Mettre à True si GPU disponible
            model_storage_directory=str(MODELS_DIR),
            download_enabled=True,
            user_network_directory=None,
            recog_network='standard',  # Modèle standard
            detector=True,
            recognizer=True,
            verbose=False  # Réduire les logs
        )

        MODEL_LOADED = True
        logger.info("✅ Modèle EasyOCR chargé avec succès")
        logger.info(f"Modèle stocké dans: {MODELS_DIR.absolute()}")

    except Exception as e:
        logger.error(f"❌ Erreur lors du chargement du modèle: {str(e)}")
        MODEL_LOADED = False
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Nettoyage à l'arrêt du service"""
    logger.info("Arrêt du microservice OCR...")
    if reader is not None:
        # EasyOCR n'a pas de méthode cleanup explicite
        pass


class PlateRecognitionResponse:
    """Classe pour les réponses de reconnaissance"""

    @staticmethod
    def success(license_plate: str, confidence: float, processing_time_ms: float,
                direction: str = "UNKNOWN", details: Dict = None) -> Dict:
        """Réponse de succès"""
        return {
            "success": True,
            "license_plate": license_plate,
            "confidence": round(confidence, 3),
            "processing_time_ms": round(processing_time_ms, 2),
            "direction": direction,
            "message": "Reconnaissance réussie",
            "timestamp": datetime.now().isoformat(),
            "details": details or {}
        }

    @staticmethod
    def error(message: str, processing_time_ms: float = 0,
              direction: str = "UNKNOWN", error_code: str = "OCR_ERROR") -> Dict:
        """Réponse d'erreur"""
        return {
            "success": False,
            "license_plate": None,
            "confidence": 0.0,
            "processing_time_ms": round(processing_time_ms, 2),
            "direction": direction,
            "message": message,
            "error_code": error_code,
            "timestamp": datetime.now().isoformat()
        }


def preprocess_image(image_array: np.ndarray) -> np.ndarray:
    """
    Prétraitement de l'image pour améliorer la reconnaissance OCR

    Args:
        image_array: Image numpy array BGR (OpenCV format)

    Returns:
        Image prétraitée en niveaux de gris
    """
    try:
        # Convertir en niveaux de gris
        gray = cv2.cvtColor(image_array, cv2.COLOR_BGR2GRAY)

        # Réduction du bruit
        gray = cv2.bilateralFilter(gray, 11, 17, 17)

        # Amélioration du contraste (CLAHE)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        gray = clahe.apply(gray)

        # Seuillage adaptatif
        gray = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY, 11, 2
        )

        # Amélioration des bords
        kernel = np.ones((2, 2), np.uint8)
        gray = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)

        return gray

    except Exception as e:
        logger.error(f"Erreur prétraitement image: {str(e)}")
        return image_array


def validate_plate_format(plate_text: str) -> Optional[str]:
    """
    Valide et nettoie le format de la plaque

    Formats supportés:
    - Français ancien: AA-123-BB
    - Français nouveau: AB-123-CD
    - International: ABC123, 123ABC
    - Avec espaces: AA 123 BB

    Args:
        plate_text: Texte brut reconnu

    Returns:
        Plaque nettoyée ou None si invalide
    """
    if not plate_text:
        return None

    # Nettoyage basique
    cleaned = plate_text.upper().strip()

    # Supprimer les caractères spéciaux (garder lettres, chiffres, tirets)
    import re
    cleaned = re.sub(r'[^A-Z0-9\-]', '', cleaned)

    # Validation de longueur
    if len(cleaned) < 5 or len(cleaned) > 12:
        logger.warning(f"Longueur plaque invalide: {cleaned} ({len(cleaned)} chars)")
        return None

    # Patterns courants
    patterns = [
        r'^[A-Z]{2}[0-9]{3}[A-Z]{2}$',  # AA123BB
        r'^[A-Z]{2}-[0-9]{3}-[A-Z]{2}$',  # AA-123-BB
        r'^[0-9]{3}[A-Z]{3}$',  # 123ABC
        r'^[A-Z]{3}[0-9]{3}$',  # ABC123
        r'^[A-Z]{1,3}[0-9]{1,4}[A-Z]{0,2}$',  # Format flexible
    ]

    for pattern in patterns:
        if re.match(pattern, cleaned):
            return cleaned

    # Si aucun pattern ne match, on retourne quand même mais avec warning
    logger.warning(f"Format plaque non standard: {cleaned}")
    return cleaned


def log_image_for_analysis(image_bytes: bytes, plate_result: Dict, direction: str):
    """
    Sauvegarde l'image pour analyse ultérieure et debugging

    Args:
        image_bytes: Image originale en bytes
        plate_result: Résultat de la reconnaissance
        direction: ENTRY ou EXIT
    """
    try:
        # Créer un sous-dossier par date
        today = datetime.now().strftime("%Y-%m-%d")
        date_dir = IMAGE_LOG_DIR / today
        date_dir.mkdir(exist_ok=True)

        # Nom de fichier basé sur timestamp et plaque
        timestamp = datetime.now().strftime("%H%M%S")
        plate = plate_result.get("license_plate", "UNKNOWN")
        filename = f"{direction}_{timestamp}_{plate}.jpg"

        filepath = date_dir / filename

        # Sauvegarder l'image
        with open(filepath, 'wb') as f:
            f.write(image_bytes)

        # Sauvegarder les métadonnées
        metadata = {
            **plate_result,
            "original_filename": filename,
            "saved_path": str(filepath.absolute()),
            "image_size_bytes": len(image_bytes)
        }

        metadata_file = filepath.with_suffix('.json')
        with open(metadata_file, 'w', encoding='utf-8') as f:
            json.dump(metadata, f, indent=2, ensure_ascii=False)

        logger.debug(f"Image loggée: {filepath}")

    except Exception as e:
        logger.error(f"Erreur logging image: {str(e)}")


@app.get("/")
async def root():
    """Endpoint racine avec informations du service"""
    return {
        "service": "ParkWise OCR Microservice",
        "version": "2.0.0",
        "status": "running" if MODEL_LOADED else "error",
        "model_loaded": MODEL_LOADED,
        "uptime": str(datetime.now() - SERVICE_START_TIME),
        "endpoints": {
            "health": "/health (GET)",
            "recognize": "/api/recognize (POST)",
            "batch_recognize": "/api/batch-recognize (POST)",
            "stats": "/api/stats (GET)"
        }
    }


@app.get("/health")
async def health_check():
    """Endpoint de santé du service"""
    health_status = {
        "status": "healthy" if MODEL_LOADED else "unhealthy",
        "model_loaded": MODEL_LOADED,
        "service": "plate-recognition",
        "timestamp": datetime.now().isoformat(),
        "uptime_seconds": (datetime.now() - SERVICE_START_TIME).total_seconds()
    }

    if not MODEL_LOADED:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OCR model not loaded"
        )

    return health_status


@app.post("/api/recognize", response_model=Dict)
async def recognize_plate(
        file: UploadFile = File(..., description="Image de la plaque d'immatriculation"),
        direction: str = "ENTRY",
        save_log: bool = True,
        background_tasks: BackgroundTasks = None
) -> Dict:
    """
    Reconnaître une plaque d'immatriculation depuis une image

    Args:
        file: Image uploadée (JPEG, PNG, etc.)
        direction: Direction du véhicule (ENTRY/EXIT)
        save_log: Sauvegarder l'image pour analyse

    Returns:
        Résultat de la reconnaissance avec plaque et confiance
    """
    start_time = time.time()

    if not MODEL_LOADED or reader is None:
        processing_time = (time.time() - start_time) * 1000
        return PlateRecognitionResponse.error(
            "Service OCR non initialisé",
            processing_time,
            direction,
            "MODEL_NOT_LOADED"
        )

    try:
        logger.info(f"Traitement demande OCR - Direction: {direction}")

        # 1. Validation du fichier
        if not file.content_type or not file.content_type.startswith('image/'):
            processing_time = (time.time() - start_time) * 1000
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Type de fichier invalide: {file.content_type}. Attendu: image/*"
            )

        # 2. Lecture de l'image
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            processing_time = (time.time() - start_time) * 1000
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Fichier image vide"
            )

        # 3. Conversion en numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            processing_time = (time.time() - start_time) * 1000
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Impossible de décoder l'image"
            )

        logger.info(f"Image reçue: {file.filename}, Taille: {img.shape}, Direction: {direction}")

        # 4. Prétraitement
        processed_img = preprocess_image(img)

        # 5. Reconnaissance OCR
        ocr_start = time.time()
        results = reader.readtext(
            processed_img,
            paragraph=False,
            decoder='beamsearch',
            beamWidth=5,
            batch_size=1,
            contrast_ths=0.1,
            adjust_contrast=0.7,
            text_threshold=0.7,
            low_text=0.4,
            link_threshold=0.4,
            canvas_size=2560,
            mag_ratio=1.5,
            slope_ths=0.1,
            ycenter_ths=0.5,
            height_ths=0.5,
            width_ths=0.5,
            add_margin=0.1
        )
        ocr_time = (time.time() - ocr_start) * 1000

        # 6. Traitement des résultats
        processing_time = (time.time() - start_time) * 1000

        if results:
            logger.info(f"EasyOCR a trouvé {len(results)} résultat(s) en {ocr_time:.2f}ms")

            # Filtrer et valider les résultats
            valid_results = []
            for (bbox, text, confidence) in results:
                cleaned_text = validate_plate_format(text)
                if cleaned_text:
                    valid_results.append({
                        "text": cleaned_text,
                        "confidence": confidence,
                        "original_text": text,
                        "bbox": bbox.tolist() if hasattr(bbox, 'tolist') else bbox
                    })

            if valid_results:
                # Trier par confiance
                valid_results.sort(key=lambda x: x["confidence"], reverse=True)
                best_result = valid_results[0]

                logger.info(f"Meilleur résultat: {best_result['text']} "
                            f"(confiance: {best_result['confidence']:.3f})")

                # Préparer la réponse
                response = PlateRecognitionResponse.success(
                    license_plate=best_result["text"],
                    confidence=best_result["confidence"],
                    processing_time_ms=processing_time,
                    direction=direction,
                    details={
                        "total_results": len(results),
                        "valid_results": len(valid_results),
                        "ocr_processing_time_ms": ocr_time,
                        "original_text": best_result["original_text"],
                        "all_results": [
                            {"text": r["text"], "confidence": r["confidence"]}
                            for r in valid_results[:3]  # Top 3 seulement
                        ]
                    }
                )

                # Logging asynchrone de l'image
                if save_log and background_tasks:
                    background_tasks.add_task(
                        log_image_for_analysis,
                        image_bytes,
                        response,
                        direction
                    )

                return response

        # Aucun résultat valide trouvé
        logger.warning(f"Aucune plaque valide détectée - Direction: {direction}")

        return PlateRecognitionResponse.error(
            message="Aucune plaque d'immatriculation valide détectée",
            processing_time_ms=processing_time,
            direction=direction,
            error_code="NO_PLATE_DETECTED"
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time = (time.time() - start_time) * 1000
        logger.error(f"Erreur reconnaissance: {str(e)}", exc_info=True)

        return PlateRecognitionResponse.error(
            message=f"Erreur interne: {str(e)}",
            processing_time_ms=processing_time,
            direction=direction,
            error_code="INTERNAL_ERROR"
        )


@app.post("/api/batch-recognize")
async def batch_recognize(
        files: List[UploadFile] = File(..., description="Liste d'images"),
        direction: str = "BATCH"
) -> Dict:
    """
    Reconnaissance par lot de plusieurs images

    Args:
        files: Liste d'images uploadées
        direction: Direction commune pour toutes les images

    Returns:
        Résultats pour chaque image
    """
    results = []

    for file in files:
        try:
            # Utiliser l'endpoint simple pour chaque image
            result = await recognize_plate(file, direction, save_log=False)
            results.append({
                "filename": file.filename,
                "success": result["success"],
                "license_plate": result["license_plate"],
                "confidence": result["confidence"],
                "processing_time_ms": result["processing_time_ms"],
                "error": result.get("message") if not result["success"] else None
            })
        except Exception as e:
            results.append({
                "filename": file.filename,
                "success": False,
                "license_plate": None,
                "confidence": 0.0,
                "processing_time_ms": 0,
                "error": str(e)
            })

    return {
        "success": any(r["success"] for r in results),
        "total_images": len(files),
        "successful_recognitions": sum(1 for r in results if r["success"]),
        "results": results,
        "timestamp": datetime.now().isoformat()
    }


@app.get("/api/stats")
async def get_service_stats() -> Dict:
    """
    Récupérer les statistiques du service
    """
    # Compter les images loggées
    image_count = 0
    total_size = 0

    if IMAGE_LOG_DIR.exists():
        for file in IMAGE_LOG_DIR.rglob("*.jpg"):
            if file.is_file():
                image_count += 1
                total_size += file.stat().st_size

    return {
        "service_uptime_seconds": (datetime.now() - SERVICE_START_TIME).total_seconds(),
        "model_loaded": MODEL_LOADED,
        "images_processed_logged": image_count,
        "total_logged_size_mb": round(total_size / (1024 * 1024), 2),
        "models_directory": str(MODELS_DIR.absolute()),
        "logs_directory": str(IMAGE_LOG_DIR.absolute()),
        "current_time": datetime.now().isoformat()
    }


@app.get("/api/test-plate/{plate_number}")
async def test_plate_format(plate_number: str) -> Dict:
    """
    Endpoint de test pour valider le format d'une plaque

    Args:
        plate_number: Numéro de plaque à tester

    Returns:
        Résultat de la validation
    """
    cleaned = validate_plate_format(plate_number)

    return {
        "original": plate_number,
        "cleaned": cleaned,
        "is_valid": cleaned is not None,
        "validation_time": datetime.now().isoformat()
    }


# Gestionnaire d'erreurs global
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Gestionnaire d'exceptions global"""
    logger.error(f"Exception non gérée: {str(exc)}", exc_info=True)

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=jsonable_encoder({
            "success": False,
            "error": "Erreur interne du serveur",
            "detail": str(exc),
            "timestamp": datetime.now().isoformat()
        })
    )


if __name__ == "__main__":
    import uvicorn

    logger.info("Lancement du serveur OCR...")

    uvicorn.run(
        "main:app",
        host="0.0.0.0",  # Écoute sur toutes les interfaces
        port=5000,  # Port par défaut
        reload=True,  # Redémarrage auto en développement
        log_level="info",
        access_log=True,
        workers=1  # EasyOCR n'est pas thread-safe
    )