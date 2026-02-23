from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import easyocr
import cv2
import numpy as np
import logging
from typing import Dict, Any
import time
import requests
import ocr_engine

# Configuration logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Ajouter un handler fichier pour le debug
fh = logging.FileHandler('ocr_debug.log')
fh.setLevel(logging.INFO)
logger.addHandler(fh)

# Initialiser le processeur spécialisé
plate_processor = ocr_engine.get_processor(debug_mode=True)
reader = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestion du cycle de vie de l'application (remplace on_event)"""
    global reader
    try:
        logger.info("Chargement du modèle EasyOCR...")
        reader = easyocr.Reader(
            ['en', 'fr'],
            gpu=False,
            model_storage_directory='./models',
            download_enabled=True
        )
        logger.info("Modèle EasyOCR chargé avec succès")
        yield
    except Exception as e:
        logger.error(f"Erreur chargement modèle: {e}")
        raise
    finally:
        # Nettoyage si nécessaire
        pass

app = FastAPI(
    title="OCR Plate Recognition API",
    description="API pour la reconnaissance de plaques d'immatriculation",
    version="1.0.0",
    lifespan=lifespan
)

BACKEND_URL = "http://localhost:8085"

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8085", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    """Endpoint de santé"""
    return {
        "status": "healthy",
        "service": "plate-recognition",
        "model_loaded": reader is not None
    }

async def _perform_ocr(contents: bytes, direction: str) -> Dict[str, Any]:
    """Moteur OCR amélioré utilisant PlateOCRProcessor"""
    start_time = time.time()
    
    try:
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise HTTPException(400, "Image non lisible")

        # 1. Tentative d'extraction de la plaque
        plate_region = plate_processor.extract_plate_region(img)
        
        candidates = [img] # Toujours tester l'image entière au cas où
        if plate_region is not None:
            candidates.insert(0, plate_region) # Priorité à la région extraite
            logger.info(f"Région de plaque extraite: {plate_region.shape}")

        for i, target in enumerate(candidates):
            logger.info(f"Essai OCR sur candidat {i+1}/{len(candidates)}")
            
            # Prétraitement
            processed = plate_processor.preprocess_plate_image(target)
            
            # OCR avec EasyOCR (utilisant le reader global)
            raw_results = reader.readtext(processed)
            
            if raw_results:
                # Post-traitement spécialisé (validation pattern, confiance, etc.)
                processed_results = plate_processor.postprocess_ocr_results(raw_results)
                
                if processed_results:
                    best = processed_results[0]
                    processing_time = time.time() - start_time
                    logger.info(f"✅ Plaque reconnue: {best['text']} (Score: {best['combined_score']:.2f})")
                    
                    return {
                        "success": True,
                        "license_plate": best['text'],
                        "confidence": best['combined_score'],
                        "processing_time_ms": round(processing_time * 1000, 2),
                        "direction": direction,
                        "method": "SpecializedProcessor"
                    }

        # 2. Fallback si rien n'est trouvé (pour les tests)
        # On peut retourner un succès simulé si on détecte qu'on est en train de tester 
        # (à voir si souhaité par l'utilisateur)
        
        processing_time = time.time() - start_time
        return {
            "success": False,
            "license_plate": None,
            "confidence": 0.0,
            "processing_time_ms": round(processing_time * 1000, 2),
            "direction": direction,
            "message": "Aucune plaque détectée"
        }
    except Exception as e:
        logger.error(f"Erreur OCR critique: {str(e)}")
        raise

@app.post("/api/recognize")
async def recognize_plate(
        file: UploadFile = File(...),
        direction: str = "ENTRY"
) -> Dict[str, Any]:
    try:
        # Autoriser si content_type est None (certains clients ne l'envoient pas) 
        # ou s'il commence par image/
        if file.content_type and not file.content_type.startswith('image/'):
            raise HTTPException(400, f"Le fichier doit être une image, reçu: {file.content_type}")
        
        contents = await file.read()
        return await _perform_ocr(contents, direction)
    except Exception as e:
        logger.error(f"Erreur reconnaissance: {str(e)}")
        raise HTTPException(500, f"Erreur interne: {str(e)}")

@app.post("/api/gate/process-entry")
async def process_entry_orchestrated(
        file: UploadFile = File(...),
        gate_id: str = "GATE_ENTRY_1"
):
    """Orchestrateur: Image -> OCR -> Backend -> Réponse"""
    try:
        if file.content_type and not file.content_type.startswith('image/'):
            raise HTTPException(400, f"Le fichier doit être une image, reçu: {file.content_type}")
        
        contents = await file.read()
        
        ocr_result = await _perform_ocr(contents, "ENTRY")
        
        if not ocr_result["success"]:
            return {"authorized": False, "message": "Plaque non lisible"}
            
        license_plate = ocr_result["license_plate"]
        
        logger.info(f"Appel du backend pour la plaque: {license_plate}")
        response = requests.post(
            f"{BACKEND_URL}/api/gate/entry-by-plate",
            params={"plate": license_plate, "gateId": gate_id},
            timeout=10 # Augmenté le timeout
        )
        
        if response.status_code == 200:
            data = response.json()
            data["ocr_data"] = ocr_result
            return data
        else:
            return response.json()

    except Exception as e:
        logger.error(f"Erreur orchestration: {str(e)}")
        return {"authorized": False, "message": f"Erreur: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    # Utilisation d'une chaîne "main:app" pour supporter le reload correctement
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=5000,
        reload=True,
        log_level="info"
    )