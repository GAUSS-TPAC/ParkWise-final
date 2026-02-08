"""
Module de moteur OCR pour la reconnaissance de plaques d'immatriculation
Contient les fonctions de bas niveau pour le traitement d'images et OCR
"""

import cv2
import numpy as np
import re
from typing import Tuple, List, Dict, Optional
import logging

logger = logging.getLogger(__name__)


class PlateOCRProcessor:
    """Processeur OCR spécialisé pour les plaques d'immatriculation"""

    # Patterns pour les plaques françaises
    FRENCH_PLATE_PATTERNS = [
        # Format ancien: AA-123-BB
        r'^[A-Z]{2}[-\s]?[0-9]{3}[-\s]?[A-Z]{2}$',

        # Format nouveau: AB-123-CD
        r'^[A-Z]{2}[-\s]?[0-9]{3}[-\s]?[A-Z]{2}$',

        # Format sans séparateurs: AA123BB
        r'^[A-Z]{2}[0-9]{3}[A-Z]{2}$',

        # Format départemental: 123-AB-45
        r'^[0-9]{1,3}[-\s]?[A-Z]{1,3}[-\s]?[0-9]{1,3}$',

        # Format temporaire: WW-123-WW
        r'^W{2}[-\s]?[0-9]{3}[-\s]?W{2}$',
    ]

    # Patterns internationaux
    INTERNATIONAL_PATTERNS = [
        # Format européen: ABC-123
        r'^[A-Z]{1,3}[-\s]?[0-9]{1,4}$',

        # Format inverse: 123-ABC
        r'^[0-9]{1,4}[-\s]?[A-Z]{1,3}$',

        # Format UK: AB12 CDE
        r'^[A-Z]{2}[0-9]{2}[-\s]?[A-Z]{3}$',

        # Format allemand: B-AB 1234
        r'^[A-Z]{1,3}[-\s]?[A-Z]{1,2}[-\s]?[0-9]{1,4}$',
    ]

    def __init__(self, debug_mode: bool = False):
        """
        Initialise le processeur OCR

        Args:
            debug_mode: Active le mode debug avec logging détaillé
        """
        self.debug_mode = debug_mode
        logger.info("PlateOCRProcessor initialisé")

    def preprocess_plate_image(self, image: np.ndarray) -> np.ndarray:
        """
        Prétraitement avancé pour les images de plaques

        Args:
            image: Image BGR en entrée

        Returns:
            Image prétraitée en niveaux de gris
        """
        try:
            # 1. Conversion en niveaux de gris
            if len(image.shape) == 3:
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            else:
                gray = image.copy()

            # 2. Détection et correction de l'inclinaison
            gray = self._correct_skew(gray)

            # 3. Réduction du bruit avec différents filtres
            # Filtre bilatéral pour préserver les bords
            gray = cv2.bilateralFilter(gray, 9, 75, 75)

            # 4. Amélioration du contraste avec CLAHE
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
            gray = clahe.apply(gray)

            # 5. Seuillage adaptatif
            gray = cv2.adaptiveThreshold(
                gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                cv2.THRESH_BINARY, 11, 2
            )

            # 6. Morphologie pour améliorer les caractères
            kernel = np.ones((2, 2), np.uint8)
            gray = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
            gray = cv2.morphologyEx(gray, cv2.MORPH_OPEN, kernel)

            # 7. Détection des bords (optionnel)
            edges = cv2.Canny(gray, 50, 150)

            if self.debug_mode:
                logger.debug(f"Prétraitement: {image.shape} → {gray.shape}")

            return gray

        except Exception as e:
            logger.error(f"Erreur prétraitement: {str(e)}")
            return image

    def _correct_skew(self, image: np.ndarray) -> np.ndarray:
        """
        Correction de l'inclinaison de l'image

        Args:
            image: Image en niveaux de gris

        Returns:
            Image corrigée
        """
        try:
            # Détection des bords
            edges = cv2.Canny(image, 50, 150, apertureSize=3)

            # Détection des lignes avec Hough
            lines = cv2.HoughLines(edges, 1, np.pi / 180, 100)

            if lines is not None:
                angles = []
                for line in lines[:10]:  # Prendre les 10 premières lignes
                    rho, theta = line[0]
                    angle = theta * 180 / np.pi - 90
                    if -45 < angle < 45:  # Filtrer les angles raisonnables
                        angles.append(angle)

                if angles:
                    median_angle = np.median(angles)

                    # Rotation si l'angle est significatif
                    if abs(median_angle) > 0.5:
                        (h, w) = image.shape[:2]
                        center = (w // 2, h // 2)
                        M = cv2.getRotationMatrix2D(center, median_angle, 1.0)
                        rotated = cv2.warpAffine(
                            image, M, (w, h),
                            flags=cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_REPLICATE
                        )

                        if self.debug_mode:
                            logger.debug(f"Correction inclinaison: {median_angle:.2f}°")

                        return rotated

            return image

        except Exception as e:
            logger.warning(f"Erreur correction inclinaison: {str(e)}")
            return image

    def extract_plate_region(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Tente d'extraire la région de la plaque

        Args:
            image: Image complète

        Returns:
            Région de la plaque extraite ou None
        """
        try:
            # Conversion en gris si nécessaire
            if len(image.shape) == 3:
                gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            else:
                gray = image.copy()

            # Amélioration du contraste
            gray = cv2.equalizeHist(gray)

            # Détection des bords
            edges = cv2.Canny(gray, 50, 150)

            # Recherche de contours
            contours, _ = cv2.findContours(
                edges, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE
            )

            if not contours:
                return None

            # Filtrer les contours par taille et ratio
            plate_contours = []
            for contour in contours:
                # Approximation du contour
                epsilon = 0.02 * cv2.arcLength(contour, True)
                approx = cv2.approxPolyDP(contour, epsilon, True)

                # On s'attend à un rectangle (4 côtés)
                if len(approx) == 4:
                    x, y, w, h = cv2.boundingRect(contour)

                    # Ratio typique d'une plaque (environ 4:1)
                    aspect_ratio = w / float(h)

                    # Filtres de taille
                    min_area = 1000
                    max_area = image.shape[0] * image.shape[1] * 0.5
                    area = w * h

                    if (min_area < area < max_area and
                            2.0 < aspect_ratio < 6.0):
                        plate_contours.append(contour)

            if plate_contours:
                # Prendre le plus grand contour valide
                plate_contour = max(plate_contours, key=cv2.contourArea)
                x, y, w, h = cv2.boundingRect(plate_contour)

                # Extraire la région avec une marge
                margin = 5
                x_start = max(0, x - margin)
                y_start = max(0, y - margin)
                x_end = min(image.shape[1], x + w + margin)
                y_end = min(image.shape[0], y + h + margin)

                plate_region = image[y_start:y_end, x_start:x_end]

                if self.debug_mode:
                    logger.debug(f"Région plaque extraite: {plate_region.shape}")

                return plate_region

            return None

        except Exception as e:
            logger.error(f"Erreur extraction région: {str(e)}")
            return None

    def validate_plate_text(self, text: str) -> Tuple[Optional[str], float]:
        """
        Valide et score le texte de plaque

        Args:
            text: Texte brut

        Returns:
            (texte_nettoyé, score_confiance)
        """
        if not text or len(text.strip()) == 0:
            return None, 0.0

        # Nettoyage initial
        cleaned = text.upper().strip()

        # Suppression des caractères non autorisés
        cleaned = re.sub(r'[^A-Z0-9\-]', '', cleaned)

        if len(cleaned) < 4 or len(cleaned) > 12:
            return None, 0.0

        # Calcul du score basé sur différents critères
        score = 0.0

        # 1. Longueur (idéal: 7-9 caractères)
        length_score = 0
        if 6 <= len(cleaned) <= 9:
            length_score = 1.0
        elif 5 <= len(cleaned) <= 11:
            length_score = 0.7
        else:
            length_score = 0.3

        # 2. Ratio lettres/chiffres
        letter_count = sum(1 for c in cleaned if c.isalpha())
        digit_count = sum(1 for c in cleaned if c.isdigit())
        total_chars = len(cleaned)

        if total_chars > 0:
            ratio_score = min(letter_count, digit_count) / (total_chars / 2)
            ratio_score = min(ratio_score, 1.0)
        else:
            ratio_score = 0

        # 3. Validation par patterns
        pattern_score = 0

        # Tester les patterns français
        for pattern in self.FRENCH_PLATE_PATTERNS:
            if re.match(pattern, cleaned):
                pattern_score = 1.0
                break

        # Tester les patterns internationaux
        if pattern_score == 0:
            for pattern in self.INTERNATIONAL_PATTERNS:
                if re.match(pattern, cleaned):
                    pattern_score = 0.8
                    break

        # 4. Score de cohérence (éviter les séquences improbables)
        consistency_score = 1.0

        # Vérifier les séquences de 4+ chiffres ou lettres
        if re.search(r'[0-9]{4,}', cleaned) or re.search(r'[A-Z]{4,}', cleaned):
            consistency_score = 0.5

        # Score final (pondéré)
        final_score = (
                length_score * 0.2 +
                ratio_score * 0.3 +
                pattern_score * 0.4 +
                consistency_score * 0.1
        )

        # Seuil minimum
        if final_score < 0.4:
            return None, final_score

        # Formater pour sortie standard
        formatted = self._format_plate_text(cleaned)

        return formatted, final_score

    def _format_plate_text(self, text: str) -> str:
        """
        Formate le texte de plaque selon les standards

        Args:
            text: Texte nettoyé

        Returns:
            Texte formaté
        """
        # Pour les plaques françaises: AA-123-BB
        if re.match(r'^[A-Z]{2}[0-9]{3}[A-Z]{2}$', text):
            return f"{text[:2]}-{text[2:5]}-{text[5:]}"

        # Pour les formats avec tirets déjà présents
        if '-' in text:
            parts = text.split('-')
            if len(parts) == 3:
                return '-'.join(parts)

        return text

    def postprocess_ocr_results(self,
                                ocr_results: List[Tuple[List, str, float]],
                                min_confidence: float = 0.3) -> List[Dict]:
        """
        Post-traitement des résultats OCR

        Args:
            ocr_results: Résultats bruts d'EasyOCR
            min_confidence: Seuil de confiance minimum

        Returns:
            Liste de résultats traités
        """
        processed_results = []

        for bbox, text, confidence in ocr_results:
            # Filtrer par confiance
            if confidence < min_confidence:
                continue

            # Valider le texte
            validated_text, validation_score = self.validate_plate_text(text)

            if validated_text:
                # Score combiné (OCR confidence + validation)
                combined_score = (confidence + validation_score) / 2

                processed_results.append({
                    'text': validated_text,
                    'original_text': text,
                    'bbox': bbox.tolist() if hasattr(bbox, 'tolist') else bbox,
                    'ocr_confidence': float(confidence),
                    'validation_score': float(validation_score),
                    'combined_score': float(combined_score)
                })

        # Trier par score combiné
        processed_results.sort(key=lambda x: x['combined_score'], reverse=True)

        if self.debug_mode:
            logger.debug(f"Résultats post-traités: {len(processed_results)}/{len(ocr_results)}")
            for i, result in enumerate(processed_results[:3]):
                logger.debug(f"  {i + 1}. {result['text']} "
                             f"(OCR: {result['ocr_confidence']:.3f}, "
                             f"Val: {result['validation_score']:.3f})")

        return processed_results


# Singleton pour usage global
_default_processor = None


def get_processor(debug_mode: bool = False) -> PlateOCRProcessor:
    """
    Obtenir l'instance du processeur (singleton)

    Args:
        debug_mode: Active le mode debug

    Returns:
        Instance de PlateOCRProcessor
    """
    global _default_processor
    if _default_processor is None:
        _default_processor = PlateOCRProcessor(debug_mode=debug_mode)
    return _default_processor


# Fonctions d'interface simplifiées
def process_image_for_ocr(image: np.ndarray,
                          extract_region: bool = True) -> np.ndarray:
    """
    Fonction utilitaire pour prétraiter une image pour l'OCR

    Args:
        image: Image d'entrée
        extract_region: Essayer d'extraire la région de la plaque

    Returns:
        Image prétraitée
    """
    processor = get_processor()

    # Essayer d'extraire la région de la plaque
    if extract_region:
        plate_region = processor.extract_plate_region(image)
        if plate_region is not None:
            image = plate_region

    # Prétraitement
    return processor.preprocess_plate_image(image)


def validate_and_format_plate(text: str) -> Tuple[Optional[str], float]:
    """
    Valide et formate un texte de plaque

    Args:
        text: Texte à valider

    Returns:
        (texte_formaté, score_confiance)
    """
    processor = get_processor()
    return processor.validate_plate_text(text)


# Test rapide
if __name__ == "__main__":
    # Test de validation
    test_cases = [
        "AB-123-CD",
        "AB123CD",
        "123ABC",
        "ABC-123",
        "12-ABC-34",
        "INVALID123",
        "TOOLONG123456",
        "SHORT",
    ]

    processor = PlateOCRProcessor(debug_mode=True)

    print("=" * 60)
    print("Test de validation de plaques")
    print("=" * 60)

    for test in test_cases:
        result, score = processor.validate_plate_text(test)
        status = "✅ VALIDE" if result else "❌ INVALIDE"
        print(f"{test:20} → {result or 'N/A':15} {status} (score: {score:.2f})")

    print("\n" + "=" * 60)
    print("Tests de formatage:")
    print("=" * 60)

    format_tests = ["AB123CD", "12ABC34", "ABC123"]
    for test in format_tests:
        formatted = processor._format_plate_text(test)
        print(f"{test:15} → {formatted}")