#!/bin/bash

# Script de démarrage du microservice Python OCR
# Ce script vérifie les prérequis et démarre le service

set -e

# Couleurs pour l'affichage
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   DÉMARRAGE DU MICROSERVICE PYTHON OCR                     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Chemin du projet
PROJECT_ROOT="/home/gauss/Bureau/4GI projet/parkWise-connexion"
OCR_DIR="$PROJECT_ROOT/Micro Service OCR"
VENV_DIR="$PROJECT_ROOT/venv_ocr"

# Vérifier que le dossier OCR existe
if [ ! -d "$OCR_DIR" ]; then
    echo -e "${RED}❌ Dossier OCR non trouvé: $OCR_DIR${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Dossier OCR trouvé${NC}"

# Se placer dans le dossier OCR
cd "$OCR_DIR"
echo -e "${BLUE}📂 Répertoire de travail: $(pwd)${NC}"

# Vérifier si l'environnement virtuel existe
if [ ! -d "$VENV_DIR" ]; then
    echo -e "${YELLOW}⚠️  Environnement virtuel non trouvé${NC}"
    echo -e "${BLUE}📦 Création de l'environnement virtuel...${NC}"
    python3 -m venv "$VENV_DIR"
    echo -e "${GREEN}✅ Environnement virtuel créé${NC}"
fi

# Activer l'environnement virtuel
echo -e "${BLUE}🔧 Activation de l'environnement virtuel...${NC}"
source "$VENV_DIR/bin/activate"
echo -e "${GREEN}✅ Environnement virtuel activé${NC}"

# Vérifier si les dépendances sont installées
echo -e "${BLUE}📦 Vérification des dépendances...${NC}"

if [ -f "requirement.txt" ]; then
    # Installer/Mettre à jour les dépendances
    echo -e "${BLUE}📥 Installation des dépendances...${NC}"
    pip install --upgrade pip -q
    pip install -r requirement.txt -q
    echo -e "${GREEN}✅ Dépendances installées${NC}"
else
    echo -e "${YELLOW}⚠️  Fichier requirement.txt non trouvé${NC}"
    echo -e "${BLUE}📥 Installation des dépendances de base...${NC}"
    pip install fastapi uvicorn easyocr opencv-python numpy -q
    echo -e "${GREEN}✅ Dépendances de base installées${NC}"
fi

# Vérifier que le fichier main.py existe
if [ ! -f "main.py" ]; then
    echo -e "${RED}❌ Fichier main.py non trouvé${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Fichier main.py trouvé${NC}"

# Créer le dossier models s'il n'existe pas
if [ ! -d "models" ]; then
    echo -e "${BLUE}📁 Création du dossier models...${NC}"
    mkdir -p models
    echo -e "${GREEN}✅ Dossier models créé${NC}"
fi

# Créer le dossier image_logs s'il n'existe pas
if [ ! -d "image_logs" ]; then
    echo -e "${BLUE}📁 Création du dossier image_logs...${NC}"
    mkdir -p image_logs
    echo -e "${GREEN}✅ Dossier image_logs créé${NC}"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   DÉMARRAGE DU SERVICE OCR                                 ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}⚠️  ATTENTION: Le premier démarrage peut prendre du temps${NC}"
echo -e "${YELLOW}   (téléchargement des modèles EasyOCR)${NC}"
echo ""
echo -e "${BLUE}🚀 Lancement du serveur sur http://0.0.0.0:5000${NC}"
echo -e "${BLUE}📝 Logs disponibles dans ocr_service.log${NC}"
echo ""
echo -e "${YELLOW}Pour arrêter le service, appuyez sur Ctrl+C${NC}"
echo ""

# Démarrer le service
python main.py
