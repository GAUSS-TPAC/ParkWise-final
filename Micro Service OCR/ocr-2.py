from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import easyocr
import cv2
import numpy as np
import logging
from typing import Dict, Any
import time

# Configuration logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="OCR Plate Recognition API",
    description="API pour la reconnaissance de plaques d'immatriculation",
    version="1.0.0"
)

# CORS pour autoriser Spring Boot
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8085", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialiser EasyOCR une seule fois au démarrage
reader = None


@app.on_event("startup")
async def startup_event():
    """Initialiser EasyOCR au démarrage"""
    global reader
    try:
        logger.info("Chargement du modèle EasyOCR...")
        reader = easyocr.Reader(
            ['en', 'fr'],  # Anglais + Français
            gpu=False,  # Mettre True si GPU disponible
            model_storage_directory='./models',
            download_enabled=True
        )
        logger.info("Modèle EasyOCR chargé avec succès")
    except Exception as e:
        logger.error(f"Erreur chargement modèle: {e}")
        raise


@app.get("/health")
async def health_check():
    """Endpoint de santé"""
    return {
        "status": "healthy",
        "service": "plate-recognition",
        "model_loaded": reader is not None
    }


@app.post("/api/recognize")
async def recognize_plate(
        file: UploadFile = File(..., description="Image de la plaque"),
        direction: str = "ENTRY"
) -> Dict[str, Any]:
    """
    Reconnaître une plaque d'immatriculation

    Args:
        file: Image de la plaque (JPEG/PNG)
        direction: ENTRY ou EXIT (pour logging)

    Returns:
        Dict avec plaque reconnue et confidence
    """
    start_time = time.time()

    try:
        logger.info(f"Traitement image - Direction: {direction}")

        # 1. Vérifier le type de fichier
        if not file.content_type.startswith('image/'):
            raise HTTPException(400, "Le fichier doit être une image")

        # 2. Lire l'image
        contents = await file.read()
        if len(contents) == 0:
            raise HTTPException(400, "Image vide")

        # 3. Convertir en numpy array
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise HTTPException(400, "Image non lisible")

        # 4. Prétraitement pour améliorer la reconnaissance
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        # Réduction du bruit
        gray = cv2.bilateralFilter(gray, 11, 17, 17)
        # Amélioration du contraste
        gray = cv2.equalizeHist(gray)

        # 5. Reconnaissance OCR
        results = reader.readtext(
            gray,
            paragraph=False,
            decoder='beamsearch',
            beamWidth=5,
            contrast_ths=0.1,
            adjust_contrast=0.5,
            text_threshold=0.7
        )

        processing_time = time.time() - start_time

        # 6. Traiter les résultats
        if results:
            # Filtrer les résultats improbables (trop courts/longs)
            filtered_results = []
            for (bbox, text, confidence) in results:
                # Plaque française typique: 2 lettres - 3 chiffres - 2 lettres
                # ou format européen: AA-123-BB
                text_clean = text.upper().replace(" ", "").replace("-", "")

                # Validation basique
                if 6 <= len(text_clean) <= 9:
                    filtered_results.append((text_clean, confidence))

            if filtered_results:
                # Prendre la plus haute confiance
                filtered_results.sort(key=lambda x: x[1], reverse=True)
                plate_text, confidence = filtered_results[0]

                logger.info(f"Plaque trouvée: {plate_text} (confiance: {confidence:.2f})")

                return {
                    "success": True,
                    "license_plate": plate_text,
                    "confidence": float(confidence),
                    "processing_time_ms": round(processing_time * 1000, 2),
                    "direction": direction,
                    "message": "Reconnaissance réussie"
                }

        # Aucune plaque trouvée
        logger.warning(f"Aucune plaque détectée - Direction: {direction}")

        return {
            "success": False,
            "license_plate": None,
            "confidence": 0.0,
            "processing_time_ms": round(processing_time * 1000, 2),
            "direction": direction,
            "message": "Aucune plaque détectée",
            "details": "Essayez avec une image plus claire"
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur reconnaissance: {str(e)}")
        raise HTTPException(500, f"Erreur interne: {str(e)}")


@app.post("/api/batch-recognize")
async def batch_recognize(files: list[UploadFile] = File(...)):
    """Reconnaissance multiple (optionnel)"""
    results = []
    for file in files:
        result = await recognize_plate(file, "BATCH")
        results.append({
            "filename": file.filename,
            "result": result
        })
    return {"results": results}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=5000,
        reload=True,  # Redémarrage auto en dev
        log_level="info"
    )