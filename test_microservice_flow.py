import requests
import time
import os

# Configuration
BACKEND_URL = "http://localhost:8085"
UPLOAD_ENDPOINT = f"{BACKEND_URL}/api/camera/upload"
API_KEY = "MY-API-KEY-123"

# Chemin vers les images de test
IMAGE_DIR = "./images/parking"


def get_all_images():
    if not os.path.exists(IMAGE_DIR):
        print(f"❌ Dossier images non trouvé: {IMAGE_DIR}")
        return []
    files = os.listdir(IMAGE_DIR)
    images = [os.path.join(IMAGE_DIR, f) for f in files if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    return sorted(images)


def send_image(image_path):
    print(f"\n--- 📸 ENVOI IMAGE : {os.path.basename(image_path)} ---")

    # Déterminer le Content-Type
    content_type = "image/png" if image_path.lower().endswith(".png") else "image/jpeg"

    try:
        with open(image_path, 'rb') as img:
            img_bytes = img.read()

        start_time = time.time()

        response = requests.post(
            UPLOAD_ENDPOINT,
            data=img_bytes,                         # Body = bytes bruts
            params={"apikey": API_KEY},             # API key en query param
            headers={"Content-Type": content_type}  # Content-Type image
        )

        duration = (time.time() - start_time) * 1000
        print(f"⏱️  Temps : {duration:.2f} ms")
        print(f"📶 Statut : {response.status_code}")

        if response.status_code == 200:
            print(f"✅ Succès : {response.text}")
        elif response.status_code == 401:
            print(f"🔒 Erreur API Key : {response.text}")
        else:
            print(f"❌ Échec : {response.text}")

    except Exception as e:
        print(f"❌ Exception : {e}")


if __name__ == "__main__":
    print("=" * 50)
    print("  TEST UPLOAD IMAGE → /api/camera/upload")
    print("=" * 50)

    images = get_all_images()

    if not images:
        print("Aucune image trouvée dans ./images/parking")
    else:
        print(f"🖼️  {len(images)} image(s) trouvée(s)\n")
        for image_path in images:
            send_image(image_path)
            time.sleep(1)  # Pause entre chaque image

    print("\n✅ Tests terminés.")
