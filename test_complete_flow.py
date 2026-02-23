#!/usr/bin/env python3
"""
Script de test complet pour le système de parking intelligent
Teste tous les scénarios : entrée, sortie, paiement, OCR, etc.
"""

import requests
import time
import os
import sys
from typing import Optional, Dict, Any
import json

# Configuration
BACKEND_URL = "http://localhost:8085"
PYTHON_OCR_URL = "http://localhost:5000"
IMAGE_DIR = "./images/parking"

# Couleurs pour l'affichage
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_header(text: str):
    """Affiche un en-tête formaté"""
    print(f"\n{Colors.BOLD}{Colors.CYAN}{'='*60}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}{text.center(60)}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.CYAN}{'='*60}{Colors.RESET}\n")

def print_success(text: str):
    """Affiche un message de succès"""
    print(f"{Colors.GREEN}✅ {text}{Colors.RESET}")

def print_error(text: str):
    """Affiche un message d'erreur"""
    print(f"{Colors.RED}❌ {text}{Colors.RESET}")

def print_warning(text: str):
    """Affiche un avertissement"""
    print(f"{Colors.YELLOW}⚠️  {text}{Colors.RESET}")

def print_info(text: str):
    """Affiche une information"""
    print(f"{Colors.BLUE}ℹ️  {text}{Colors.RESET}")

def find_test_images():
    """Trouve toutes les images de test disponibles"""
    if not os.path.exists(IMAGE_DIR):
        print_error(f"Dossier images non trouvé: {IMAGE_DIR}")
        return []
    
    files = os.listdir(IMAGE_DIR)
    images = [os.path.join(IMAGE_DIR, f) for f in files 
              if f.endswith(('.jpg', '.jpeg', '.png'))]
    
    return images

def test_python_ocr_health():
    """Test 1: Vérifier la santé du microservice Python OCR"""
    print_header("TEST 1: Santé du Microservice Python OCR")
    
    try:
        response = requests.get(f"{PYTHON_OCR_URL}/health", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Service Python OCR opérationnel")
            print_info(f"Status: {data.get('status')}")
            print_info(f"Service: {data.get('service')}")
            print_info(f"Modèle chargé: {data.get('model_loaded')}")
            
            if data.get('model_loaded'):
                print_success("Modèle EasyOCR chargé avec succès")
                return True
            else:
                print_error("Modèle EasyOCR non chargé")
                return False
        else:
            print_error(f"Code de statut inattendu: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print_error("Impossible de se connecter au service Python OCR")
        print_warning("Assurez-vous que le service est démarré sur le port 5000")
        return False
    except Exception as e:
        print_error(f"Erreur: {str(e)}")
        return False

def test_backend_health():
    """Test 2: Vérifier la santé du backend Spring Boot"""
    print_header("TEST 2: Santé du Backend Spring Boot")
    
    try:
        response = requests.get(f"{BACKEND_URL}/api/gate/health", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print_success("Backend Spring Boot opérationnel")
            print_info(f"Status: {data.get('status')}")
            print_info(f"Service: {data.get('service')}")
            print_info(f"Timestamp: {data.get('timestamp')}")
            return True
        else:
            print_error(f"Code de statut inattendu: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print_error("Impossible de se connecter au backend Spring Boot")
        print_warning("Assurez-vous que le backend est démarré sur le port 8085")
        return False
    except Exception as e:
        print_error(f"Erreur: {str(e)}")
        return False

def test_direct_ocr(image_path: str):
    """Test 3: Test direct du microservice OCR"""
    print_header("TEST 3: Reconnaissance OCR Directe")
    
    print_info(f"Image testée: {os.path.basename(image_path)}")
    
    try:
        with open(image_path, 'rb') as img:
            files = {'file': img}
            data = {'direction': 'TEST'}
            
            start_time = time.time()
            response = requests.post(
                f"{PYTHON_OCR_URL}/api/recognize",
                files=files,
                data=data,
                timeout=10
            )
            duration = (time.time() - start_time) * 1000
            
            print_info(f"Temps de réponse: {duration:.2f} ms")
            
            if response.status_code == 200:
                result = response.json()
                
                if result.get('success'):
                    print_success("Reconnaissance réussie")
                    print_info(f"Plaque détectée: {result.get('license_plate')}")
                    print_info(f"Confiance: {result.get('confidence'):.2%}")
                    print_info(f"Temps de traitement OCR: {result.get('processing_time_ms'):.2f} ms")
                    return result.get('license_plate')
                else:
                    print_warning("Aucune plaque détectée")
                    print_info(f"Message: {result.get('message')}")
                    return None
            else:
                print_error(f"Erreur HTTP: {response.status_code}")
                return None
                
    except Exception as e:
        print_error(f"Erreur lors du test OCR: {str(e)}")
        return None

def test_vehicle_entry(image_path: str) -> Optional[Dict[str, Any]]:
    """Test 4: Simulation d'entrée de véhicule"""
    print_header("TEST 4: Entrée de Véhicule")
    
    print_info(f"Image utilisée: {os.path.basename(image_path)}")
    
    try:
        with open(image_path, 'rb') as img:
            files = {'image': img}
            data = {'gateId': 'GATE_ENTRY_1'}
            
            start_time = time.time()
            response = requests.post(
                f"{BACKEND_URL}/api/gate/entry",
                files=files,
                data=data,
                timeout=15
            )
            duration = (time.time() - start_time) * 1000
            
            print_info(f"Temps de réponse total: {duration:.2f} ms")
            print_info(f"Code de statut: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print_success("ENTRÉE AUTORISÉE")
                print_info(f"Session ID: {result.get('sessionId')}")
                print_info(f"Plaque: {result.get('licensePlate')}")
                print_info(f"Confiance OCR: {result.get('confidence'):.2%}")
                print_info(f"Message: {result.get('message')}")
                print_info(f"Action: {result.get('action')}")
                print_info(f"Temps de traitement: {result.get('processingTimeMs')} ms")
                return result
                
            elif response.status_code == 403:
                result = response.json()
                print_warning("ENTRÉE REFUSÉE")
                print_info(f"Raison: {result.get('message')}")
                return None
                
            elif response.status_code == 400:
                print_error("Requête invalide")
                print_info(response.text)
                return None
                
            else:
                print_error(f"Erreur inattendue: {response.status_code}")
                print_info(response.text)
                return None
                
    except Exception as e:
        print_error(f"Erreur lors du test d'entrée: {str(e)}")
        return None

def test_vehicle_exit(image_path: str, session_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Test 5: Simulation de sortie de véhicule"""
    print_header("TEST 5: Sortie de Véhicule")
    
    print_info(f"Image utilisée: {os.path.basename(image_path)}")
    if session_id:
        print_info(f"Session ID attendue: {session_id}")
    
    # Pause pour simuler le stationnement
    print_info("Simulation du stationnement (5 secondes)...")
    time.sleep(5)
    
    try:
        with open(image_path, 'rb') as img:
            files = {'image': img}
            data = {'gateId': 'GATE_EXIT_1'}
            
            start_time = time.time()
            response = requests.post(
                f"{BACKEND_URL}/api/gate/exit",
                files=files,
                data=data,
                timeout=15
            )
            duration = (time.time() - start_time) * 1000
            
            print_info(f"Temps de réponse total: {duration:.2f} ms")
            print_info(f"Code de statut: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print_success("SORTIE AUTORISÉE (Déjà payé)")
                print_info(f"Session ID: {result.get('sessionId')}")
                print_info(f"Plaque: {result.get('licensePlate')}")
                print_info(f"Message: {result.get('message')}")
                return result
                
            elif response.status_code == 402:  # Payment Required
                result = response.json()
                print_warning("PAIEMENT REQUIS")
                print_info(f"Session ID: {result.get('sessionId')}")
                print_info(f"Plaque: {result.get('licensePlate')}")
                print_info(f"Montant dû: {result.get('amountDue')} FCFA")
                print_info(f"Durée: {result.get('durationMinutes')} minutes")
                print_info(f"Message: {result.get('message')}")
                print_info(f"Action: {result.get('action')}")
                return result
                
            elif response.status_code == 403:
                result = response.json()
                print_error("SORTIE REFUSÉE")
                print_info(f"Raison: {result.get('message')}")
                return None
                
            else:
                print_error(f"Erreur inattendue: {response.status_code}")
                print_info(response.text)
                return None
                
    except Exception as e:
        print_error(f"Erreur lors du test de sortie: {str(e)}")
        return None

def test_search_active_session(license_plate: str):
    """Test 6: Recherche d'une session active par plaque"""
    print_header("TEST 6: Recherche de Session Active")
    
    print_info(f"Recherche de session pour: {license_plate}")
    
    try:
        response = requests.get(
            f"{BACKEND_URL}/api/gate/entry/active/{license_plate}",
            timeout=5
        )
        
        if response.status_code == 200:
            session = response.json()
            print_success("Session active trouvée")
            print_info(f"ID: {session.get('id')}")
            print_info(f"Plaque: {session.get('licensePlate')}")
            print_info(f"Heure d'entrée: {session.get('entryTime')}")
            print_info(f"Statut: {session.get('status')}")
            print_info(f"Montant: {session.get('amount')} FCFA")
            return session
            
        elif response.status_code == 404:
            print_warning("Aucune session active trouvée")
            return None
            
        else:
            print_error(f"Erreur: {response.status_code}")
            return None
            
    except Exception as e:
        print_error(f"Erreur lors de la recherche: {str(e)}")
        return None

def run_complete_test_suite():
    """Exécute la suite complète de tests"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}")
    print("╔════════════════════════════════════════════════════════════╗")
    print("║   SUITE DE TESTS COMPLÈTE - SYSTÈME DE PARKING INTELLIGENT ║")
    print("╚════════════════════════════════════════════════════════════╝")
    print(f"{Colors.RESET}\n")
    
    # Statistiques
    tests_passed = 0
    tests_failed = 0
    
    # Test 1: Santé Python OCR
    if test_python_ocr_health():
        tests_passed += 1
    else:
        tests_failed += 1
        print_error("Le microservice Python OCR n'est pas disponible. Arrêt des tests.")
        return
    
    # Test 2: Santé Backend
    if test_backend_health():
        tests_passed += 1
    else:
        tests_failed += 1
        print_error("Le backend Spring Boot n'est pas disponible. Arrêt des tests.")
        return
    
    # Trouver les images de test
    images = find_test_images()
    
    if not images:
        print_error("Aucune image de test trouvée. Arrêt des tests.")
        return
    
    print_info(f"{len(images)} image(s) de test trouvée(s)")
    
    # Utiliser la première image pour les tests
    test_image = images[0]
    
    # Test 3: OCR Direct
    detected_plate = test_direct_ocr(test_image)
    if detected_plate:
        tests_passed += 1
    else:
        tests_failed += 1
        print_warning("OCR n'a pas pu détecter de plaque, mais on continue...")
    
    # Test 4: Entrée de véhicule
    entry_result = test_vehicle_entry(test_image)
    if entry_result and entry_result.get('authorized'):
        tests_passed += 1
        session_id = entry_result.get('sessionId')
        license_plate = entry_result.get('licensePlate')
        
        # Test 6: Recherche de session
        if test_search_active_session(license_plate):
            tests_passed += 1
        else:
            tests_failed += 1
        
        # Test 5: Sortie de véhicule
        exit_result = test_vehicle_exit(test_image, session_id)
        if exit_result:
            tests_passed += 1
        else:
            tests_failed += 1
    else:
        tests_failed += 1
        print_warning("Impossible de tester la sortie sans entrée réussie")
    
    # Résumé final
    print_header("RÉSUMÉ DES TESTS")
    
    total_tests = tests_passed + tests_failed
    success_rate = (tests_passed / total_tests * 100) if total_tests > 0 else 0
    
    print(f"\n{Colors.BOLD}Tests réussis: {Colors.GREEN}{tests_passed}{Colors.RESET}")
    print(f"{Colors.BOLD}Tests échoués: {Colors.RED}{tests_failed}{Colors.RESET}")
    print(f"{Colors.BOLD}Taux de réussite: {Colors.CYAN}{success_rate:.1f}%{Colors.RESET}\n")
    
    if tests_failed == 0:
        print_success("🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS ! 🎉")
    else:
        print_warning(f"⚠️  {tests_failed} test(s) ont échoué. Vérifiez les logs ci-dessus.")
    
    print("\n")

def interactive_menu():
    """Menu interactif pour les tests"""
    while True:
        print(f"\n{Colors.BOLD}{Colors.CYAN}=== MENU DE TEST INTERACTIF ==={Colors.RESET}")
        print("1. Tester la santé du microservice Python OCR")
        print("2. Tester la santé du backend Spring Boot")
        print("3. Test OCR direct sur une image")
        print("4. Simuler une entrée de véhicule")
        print("5. Simuler une sortie de véhicule")
        print("6. Rechercher une session active")
        print("7. Exécuter la suite complète de tests")
        print("0. Quitter")
        
        choice = input(f"\n{Colors.BOLD}Votre choix: {Colors.RESET}")
        
        if choice == "1":
            test_python_ocr_health()
        elif choice == "2":
            test_backend_health()
        elif choice == "3":
            images = find_test_images()
            if images:
                print("\nImages disponibles:")
                for i, img in enumerate(images):
                    print(f"{i+1}. {os.path.basename(img)}")
                img_choice = input("Choisir une image (numéro): ")
                try:
                    idx = int(img_choice) - 1
                    if 0 <= idx < len(images):
                        test_direct_ocr(images[idx])
                except ValueError:
                    print_error("Choix invalide")
        elif choice == "4":
            images = find_test_images()
            if images:
                print("\nImages disponibles:")
                for i, img in enumerate(images):
                    print(f"{i+1}. {os.path.basename(img)}")
                img_choice = input("Choisir une image (numéro): ")
                try:
                    idx = int(img_choice) - 1
                    if 0 <= idx < len(images):
                        test_vehicle_entry(images[idx])
                except ValueError:
                    print_error("Choix invalide")
        elif choice == "5":
            images = find_test_images()
            if images:
                print("\nImages disponibles:")
                for i, img in enumerate(images):
                    print(f"{i+1}. {os.path.basename(img)}")
                img_choice = input("Choisir une image (numéro): ")
                try:
                    idx = int(img_choice) - 1
                    if 0 <= idx < len(images):
                        test_vehicle_exit(images[idx])
                except ValueError:
                    print_error("Choix invalide")
        elif choice == "6":
            plate = input("Entrer le numéro de plaque: ")
            test_search_active_session(plate)
        elif choice == "7":
            run_complete_test_suite()
        elif choice == "0":
            print_info("Au revoir !")
            break
        else:
            print_error("Choix invalide")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--auto":
        # Mode automatique
        run_complete_test_suite()
    else:
        # Mode interactif
        interactive_menu()
