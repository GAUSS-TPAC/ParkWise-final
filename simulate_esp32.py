import requests
import time
import os
import sys

# Configuration
BACKEND_URL = "http://localhost:8085"
ENTRY_ENDPOINT = f"{BACKEND_URL}/api/gate/entry"
EXIT_ENDPOINT = f"{BACKEND_URL}/api/gate/exit"

# Chemin vers une image de test (choisissez-en une dans votre dossier images/parking)
# Si aucune image n'est trouvée, le script s'arrêtera
IMAGE_DIR = "./images/parking"

def find_first_image():
    if not os.path.exists(IMAGE_DIR):
        print(f"❌ Dossier images non trouvé: {IMAGE_DIR}")
        return None
    
    files = os.listdir(IMAGE_DIR)
    images = [f for f in files if f.endswith(('.jpg', '.jpeg', '.png'))]
    
    if not images:
        print("❌ Aucune image trouvée.")
        return None
        
    return os.path.join(IMAGE_DIR, images[0])

def simulate_entry(image_path):
    print("\n--- 🚗 SIMULATION ENTRÉE ---")
    print(f"Envoi de l'image : {image_path}")
    
    try:
        with open(image_path, 'rb') as img:
            files = {'image': img}
            data = {'gateId': 'GATE_ENTRY_1'}
            
            start_time = time.time()
            response = requests.post(ENTRY_ENDPOINT, files=files, data=data)
            duration = (time.time() - start_time) * 1000
            
            print(f"⏱️ Temps de réponse : {duration:.2f} ms")
            print(f"Code statut : {response.status_code}")
            
            if response.status_code == 200:
                json_resp = response.json()
                print("✅ RÉPONSE SUCCÈS :")
                print(f"   - Autorisé : {json_resp.get('authorized')}")
                print(f"   - Session ID : {json_resp.get('sessionId')}")
                print(f"   - Message : {json_resp.get('message')}")
                return json_resp
            else:
                print("❌ ERREUR :")
                print(response.text)
                return None
                
    except Exception as e:
        print(f"❌ Exception lors de l'appel : {e}")
        return None

def simulate_exit(image_path, session_id=None):
    print("\n--- 🚙 SIMULATION SORTIE ---")
    print(f"Envoi de l'image pour sortie : {image_path}")
    
    # Pause pour simuler un temps de stationnement (optionnel)
    print("⏳ Attente de 2 secondes pour simuler le parking...")
    time.sleep(2)
    
    try:
        with open(image_path, 'rb') as img:
            files = {'image': img}
            data = {'gateId': 'GATE_EXIT_1'}
            
            start_time = time.time()
            response = requests.post(EXIT_ENDPOINT, files=files, data=data)
            duration = (time.time() - start_time) * 1000
            
            print(f"⏱️ Temps de réponse : {duration:.2f} ms")
            
            if response.status_code == 200:
                print("✅ SORTIE AUTORISÉE (Gratuit ou Déjà payé)")
                print(response.json())
            elif response.status_code == 402: # Payment Required
                print("💰 PAIEMENT REQUIS")
                json_resp = response.json()
                print(f"   - Montant dû : {json_resp.get('amountDue')} FCFA")
                print(f"   - Durée : {json_resp.get('durationMinutes')} min")
                print(f"   - Message : {json_resp.get('message')}")
            else:
                print(f"⚠️ Réponse inattendue ({response.status_code}) :")
                print(response.text)
                
    except Exception as e:
        print(f"❌ Exception lors de l'appel : {e}")

if __name__ == "__main__":
    # Trouver une image de test
    test_image = find_first_image()
    
    if test_image:
        # 1. Simuler l'entrée
        entry_response = simulate_entry(test_image)
        
        if entry_response and entry_response.get('authorized'):
            # 2. Si entrée réussie, simuler la sortie avec la même image (même plaque)
            simulate_exit(test_image, entry_response.get('sessionId'))
        else:
            print("\n⛔ Arrêt de la simulation suite échec entrée.")
    else:
        print("Veuillez ajouter une image de plaque d'immatriculation dans le dossier 'images/parking'.")
