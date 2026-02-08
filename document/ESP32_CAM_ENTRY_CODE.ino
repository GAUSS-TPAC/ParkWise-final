/**
 * ParkWise ESP32-CAM - Code pour portail d'ENTRÉE
 * 
 * Fonctionnalités:
 * - Capture d'image lors de la détection de véhicule
 * - Envoi au backend pour reconnaissance OCR
 * - Ouverture automatique de la barrière si autorisé
 * 
 * Matériel requis:
 * - ESP32-CAM
 * - Servo moteur (barrière)
 * - Capteur de présence (optionnel: ultrason HC-SR04)
 */

#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>
#include <ESP32Servo.h>

// ============= CONFIGURATION WIFI =============
const char* ssid = "VOTRE_WIFI_SSID";
const char* password = "VOTRE_WIFI_PASSWORD";

// ============= CONFIGURATION BACKEND =============
const char* BACKEND_URL = "http://192.168.1.100:8085";  // Remplacer par l'IP de votre serveur
const char* ENTRY_ENDPOINT = "/api/gate/entry";
const char* GATE_ID = "GATE_ENTRY_1";

// ============= PINS =============
#define SERVO_PIN 13        // Pin du servo (barrière)
#define TRIGGER_PIN 12      // Pin capteur ultrason (optionnel)
#define ECHO_PIN 14         // Pin capteur ultrason (optionnel)
#define LED_PIN 4           // LED flash de la caméra

// ============= VARIABLES GLOBALES =============
Servo gateServo;
const int GATE_CLOSED_ANGLE = 0;    // Angle barrière fermée
const int GATE_OPEN_ANGLE = 90;     // Angle barrière ouverte
const int GATE_OPEN_DURATION = 5000; // Durée d'ouverture (ms)

// ============= CONFIGURATION CAMÉRA ESP32-CAM =============
void setupCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = 5;
  config.pin_d1 = 18;
  config.pin_d2 = 19;
  config.pin_d3 = 21;
  config.pin_d4 = 36;
  config.pin_d5 = 39;
  config.pin_d6 = 34;
  config.pin_d7 = 35;
  config.pin_xclk = 0;
  config.pin_pclk = 22;
  config.pin_vsync = 25;
  config.pin_href = 23;
  config.pin_sscb_sda = 26;
  config.pin_sscb_scl = 27;
  config.pin_pwdn = 32;
  config.pin_reset = -1;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;

  // Qualité d'image
  if(psramFound()){
    config.frame_size = FRAMESIZE_UXGA;  // 1600x1200
    config.jpeg_quality = 10;
    config.fb_count = 2;
  } else {
    config.frame_size = FRAMESIZE_SVGA;  // 800x600
    config.jpeg_quality = 12;
    config.fb_count = 1;
  }

  // Initialiser la caméra
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("❌ Erreur init caméra: 0x%x\n", err);
    return;
  }
  
  Serial.println("✅ Caméra initialisée");
}

// ============= SETUP =============
void setup() {
  Serial.begin(115200);
  Serial.println("\n🚗 ParkWise ESP32-CAM - PORTAIL ENTRÉE");

  // Configuration des pins
  pinMode(LED_PIN, OUTPUT);
  pinMode(TRIGGER_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  // Initialiser le servo
  gateServo.attach(SERVO_PIN);
  closeGate();

  // Connexion WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connexion WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n✅ WiFi connecté");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  // Initialiser la caméra
  setupCamera();

  Serial.println("✅ Système prêt - En attente de véhicules...\n");
}

// ============= LOOP PRINCIPAL =============
void loop() {
  // Détecter la présence d'un véhicule
  if (vehicleDetected()) {
    Serial.println("🚗 Véhicule détecté !");
    
    // Allumer le flash
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    
    // Capturer l'image
    camera_fb_t* fb = esp_camera_fb_get();
    
    // Éteindre le flash
    digitalWrite(LED_PIN, LOW);
    
    if (!fb) {
      Serial.println("❌ Échec capture image");
      return;
    }
    
    Serial.printf("📸 Image capturée: %d bytes\n", fb->len);
    
    // Envoyer au backend
    bool authorized = sendToBackend(fb);
    
    // Libérer la mémoire
    esp_camera_fb_return(fb);
    
    // Ouvrir la barrière si autorisé
    if (authorized) {
      openGate();
      delay(GATE_OPEN_DURATION);
      closeGate();
    }
    
    // Attendre avant la prochaine détection
    delay(3000);
  }
  
  delay(100);
}

// ============= DÉTECTION DE VÉHICULE =============
bool vehicleDetected() {
  // Envoyer une impulsion ultrason
  digitalWrite(TRIGGER_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIGGER_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIGGER_PIN, LOW);
  
  // Lire l'écho
  long duration = pulseIn(ECHO_PIN, HIGH);
  int distance = duration * 0.034 / 2;  // Convertir en cm
  
  // Détecter si un véhicule est à moins de 50cm
  return (distance > 0 && distance < 50);
}

// ============= ENVOI AU BACKEND =============
bool sendToBackend(camera_fb_t* fb) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi déconnecté");
    return false;
  }

  HTTPClient http;
  
  // Construire l'URL
  String url = String(BACKEND_URL) + ENTRY_ENDPOINT;
  Serial.println("📤 Envoi au backend: " + url);
  
  http.begin(url);
  
  // Créer le corps multipart/form-data
  String boundary = "----ESP32Boundary";
  String contentType = "multipart/form-data; boundary=" + boundary;
  http.addHeader("Content-Type", contentType);
  
  // Construire le corps de la requête
  String bodyStart = "--" + boundary + "\r\n";
  bodyStart += "Content-Disposition: form-data; name=\"image\"; filename=\"plate.jpg\"\r\n";
  bodyStart += "Content-Type: image/jpeg\r\n\r\n";
  
  String bodyEnd = "\r\n--" + boundary + "\r\n";
  bodyEnd += "Content-Disposition: form-data; name=\"gateId\"\r\n\r\n";
  bodyEnd += String(GATE_ID) + "\r\n";
  bodyEnd += "--" + boundary + "--\r\n";
  
  // Calculer la taille totale
  int totalLength = bodyStart.length() + fb->len + bodyEnd.length();
  
  // Créer le buffer complet
  uint8_t* fullBody = (uint8_t*)malloc(totalLength);
  if (!fullBody) {
    Serial.println("❌ Erreur allocation mémoire");
    http.end();
    return false;
  }
  
  // Copier les données
  memcpy(fullBody, bodyStart.c_str(), bodyStart.length());
  memcpy(fullBody + bodyStart.length(), fb->buf, fb->len);
  memcpy(fullBody + bodyStart.length() + fb->len, bodyEnd.c_str(), bodyEnd.length());
  
  // Envoyer la requête POST
  int httpCode = http.POST(fullBody, totalLength);
  
  // Libérer la mémoire
  free(fullBody);
  
  // Traiter la réponse
  bool authorized = false;
  
  if (httpCode > 0) {
    Serial.printf("📥 Réponse HTTP: %d\n", httpCode);
    
    if (httpCode == HTTP_CODE_OK) {
      String payload = http.getString();
      Serial.println("✅ Réponse: " + payload);
      
      // Parser la réponse JSON (simple)
      if (payload.indexOf("\"authorized\":true") > 0) {
        authorized = true;
        Serial.println("✅ AUTORISATION ACCORDÉE");
        
        // Extraire la plaque (optionnel)
        int plateStart = payload.indexOf("\"licensePlate\":\"") + 16;
        int plateEnd = payload.indexOf("\"", plateStart);
        if (plateStart > 16 && plateEnd > plateStart) {
          String plate = payload.substring(plateStart, plateEnd);
          Serial.println("🚗 Plaque: " + plate);
        }
      } else {
        Serial.println("❌ AUTORISATION REFUSÉE");
      }
    } else {
      Serial.printf("⚠️ Code HTTP inattendu: %d\n", httpCode);
    }
  } else {
    Serial.printf("❌ Erreur HTTP: %s\n", http.errorToString(httpCode).c_str());
  }
  
  http.end();
  return authorized;
}

// ============= CONTRÔLE BARRIÈRE =============
void openGate() {
  Serial.println("🚪 Ouverture de la barrière...");
  gateServo.write(GATE_OPEN_ANGLE);
}

void closeGate() {
  Serial.println("🚪 Fermeture de la barrière...");
  gateServo.write(GATE_CLOSED_ANGLE);
}
