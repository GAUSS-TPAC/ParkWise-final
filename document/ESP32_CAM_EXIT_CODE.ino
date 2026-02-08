/**
 * ParkWise ESP32-CAM - Code pour portail de SORTIE
 * 
 * Fonctionnalités:
 * - Capture d'image lors de la détection de véhicule
 * - Envoi au backend pour reconnaissance OCR
 * - Vérification du statut de paiement (polling)
 * - Ouverture de la barrière après paiement confirmé
 * 
 * Matériel requis:
 * - ESP32-CAM
 * - Servo moteur (barrière)
 * - Capteur de présence (optionnel: ultrason HC-SR04)
 * - Écran LCD 16x2 I2C (optionnel: affichage montant)
 */

#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>
#include <ESP32Servo.h>
#include <ArduinoJson.h>  // Installer via Library Manager

// ============= CONFIGURATION WIFI =============
const char* ssid = "VOTRE_WIFI_SSID";
const char* password = "VOTRE_WIFI_PASSWORD";

// ============= CONFIGURATION BACKEND =============
const char* BACKEND_URL = "http://192.168.1.100:8085";
const char* EXIT_ENDPOINT = "/api/gate/exit";
const char* PAYMENT_STATUS_ENDPOINT = "/api/payment/status/";
const char* GATE_ID = "GATE_EXIT_1";

// ============= PINS =============
#define SERVO_PIN 13
#define TRIGGER_PIN 12
#define ECHO_PIN 14
#define LED_PIN 4
#define BUZZER_PIN 15  // Buzzer pour notification

// ============= VARIABLES GLOBALES =============
Servo gateServo;
const int GATE_CLOSED_ANGLE = 0;
const int GATE_OPEN_ANGLE = 90;
const int GATE_OPEN_DURATION = 5000;
const int PAYMENT_CHECK_INTERVAL = 5000;  // Vérifier toutes les 5 secondes
const int MAX_PAYMENT_WAIT = 300000;      // Timeout 5 minutes

String currentSessionId = "";

// ============= CONFIGURATION CAMÉRA =============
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

  if(psramFound()){
    config.frame_size = FRAMESIZE_UXGA;
    config.jpeg_quality = 10;
    config.fb_count = 2;
  } else {
    config.frame_size = FRAMESIZE_SVGA;
    config.jpeg_quality = 12;
    config.fb_count = 1;
  }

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
  Serial.println("\n🚙 ParkWise ESP32-CAM - PORTAIL SORTIE");

  pinMode(LED_PIN, OUTPUT);
  pinMode(TRIGGER_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  gateServo.attach(SERVO_PIN);
  closeGate();

  WiFi.begin(ssid, password);
  Serial.print("Connexion WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n✅ WiFi connecté");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  setupCamera();

  Serial.println("✅ Système prêt - En attente de véhicules...\n");
}

// ============= LOOP PRINCIPAL =============
void loop() {
  if (vehicleDetected()) {
    Serial.println("🚙 Véhicule détecté à la sortie !");
    
    // Capturer l'image
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    camera_fb_t* fb = esp_camera_fb_get();
    digitalWrite(LED_PIN, LOW);
    
    if (!fb) {
      Serial.println("❌ Échec capture image");
      return;
    }
    
    Serial.printf("📸 Image capturée: %d bytes\n", fb->len);
    
    // Envoyer au backend
    ExitResponse response = sendExitRequest(fb);
    esp_camera_fb_return(fb);
    
    // Traiter la réponse
    if (response.authorized) {
      // Paiement déjà effectué
      Serial.println("✅ Paiement déjà confirmé");
      openGate();
      delay(GATE_OPEN_DURATION);
      closeGate();
    } 
    else if (response.waitPayment) {
      // Attendre le paiement
      Serial.printf("💰 Paiement requis: %d FCFA\n", response.amount);
      Serial.printf("⏱️ Durée: %d minutes\n", response.durationMinutes);
      
      // Bip pour notifier
      beep(2);
      
      // Attendre le paiement
      bool paid = waitForPayment(response.sessionId);
      
      if (paid) {
        Serial.println("✅ Paiement confirmé !");
        beep(3);
        openGate();
        delay(GATE_OPEN_DURATION);
        closeGate();
      } else {
        Serial.println("⏰ Timeout paiement");
        beepError();
      }
    }
    else {
      Serial.println("❌ Accès refusé");
      beepError();
    }
    
    delay(3000);
  }
  
  delay(100);
}

// ============= STRUCTURES DE DONNÉES =============
struct ExitResponse {
  bool authorized;
  bool waitPayment;
  String sessionId;
  int amount;
  int durationMinutes;
  String licensePlate;
};

// ============= DÉTECTION DE VÉHICULE =============
bool vehicleDetected() {
  digitalWrite(TRIGGER_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIGGER_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIGGER_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH);
  int distance = duration * 0.034 / 2;
  
  return (distance > 0 && distance < 50);
}

// ============= ENVOI REQUÊTE SORTIE =============
ExitResponse sendExitRequest(camera_fb_t* fb) {
  ExitResponse response;
  response.authorized = false;
  response.waitPayment = false;
  
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi déconnecté");
    return response;
  }

  HTTPClient http;
  String url = String(BACKEND_URL) + EXIT_ENDPOINT;
  Serial.println("📤 Envoi au backend: " + url);
  
  http.begin(url);
  
  // Créer multipart/form-data
  String boundary = "----ESP32Boundary";
  String contentType = "multipart/form-data; boundary=" + boundary;
  http.addHeader("Content-Type", contentType);
  
  String bodyStart = "--" + boundary + "\r\n";
  bodyStart += "Content-Disposition: form-data; name=\"image\"; filename=\"plate.jpg\"\r\n";
  bodyStart += "Content-Type: image/jpeg\r\n\r\n";
  
  String bodyEnd = "\r\n--" + boundary + "\r\n";
  bodyEnd += "Content-Disposition: form-data; name=\"gateId\"\r\n\r\n";
  bodyEnd += String(GATE_ID) + "\r\n";
  bodyEnd += "--" + boundary + "--\r\n";
  
  int totalLength = bodyStart.length() + fb->len + bodyEnd.length();
  uint8_t* fullBody = (uint8_t*)malloc(totalLength);
  
  if (!fullBody) {
    Serial.println("❌ Erreur allocation mémoire");
    http.end();
    return response;
  }
  
  memcpy(fullBody, bodyStart.c_str(), bodyStart.length());
  memcpy(fullBody + bodyStart.length(), fb->buf, fb->len);
  memcpy(fullBody + bodyStart.length() + fb->len, bodyEnd.c_str(), bodyEnd.length());
  
  int httpCode = http.POST(fullBody, totalLength);
  free(fullBody);
  
  if (httpCode > 0) {
    Serial.printf("📥 Réponse HTTP: %d\n", httpCode);
    String payload = http.getString();
    Serial.println("Réponse: " + payload);
    
    // Parser JSON
    DynamicJsonDocument doc(1024);
    DeserializationError error = deserializeJson(doc, payload);
    
    if (!error) {
      response.authorized = doc["authorized"] | false;
      response.sessionId = doc["sessionId"].as<String>();
      response.licensePlate = doc["licensePlate"].as<String>();
      
      String action = doc["action"].as<String>();
      if (action == "WAIT_PAYMENT") {
        response.waitPayment = true;
        response.amount = doc["amountDue"] | 0;
        response.durationMinutes = doc["durationMinutes"] | 0;
      }
    }
  } else {
    Serial.printf("❌ Erreur HTTP: %s\n", http.errorToString(httpCode).c_str());
  }
  
  http.end();
  return response;
}

// ============= ATTENTE PAIEMENT (POLLING) =============
bool waitForPayment(String sessionId) {
  Serial.println("⏳ En attente du paiement...");
  
  unsigned long startTime = millis();
  
  while (millis() - startTime < MAX_PAYMENT_WAIT) {
    Serial.println("🔍 Vérification statut paiement...");
    
    if (checkPaymentStatus(sessionId)) {
      return true;
    }
    
    // Attendre avant la prochaine vérification
    delay(PAYMENT_CHECK_INTERVAL);
  }
  
  return false;  // Timeout
}

// ============= VÉRIFICATION STATUT PAIEMENT =============
bool checkPaymentStatus(String sessionId) {
  if (WiFi.status() != WL_CONNECTED) {
    return false;
  }

  HTTPClient http;
  String url = String(BACKEND_URL) + PAYMENT_STATUS_ENDPOINT + sessionId;
  
  http.begin(url);
  int httpCode = http.GET();
  
  bool isPaid = false;
  
  if (httpCode == HTTP_CODE_OK) {
    String payload = http.getString();
    
    DynamicJsonDocument doc(512);
    DeserializationError error = deserializeJson(doc, payload);
    
    if (!error) {
      isPaid = doc["authorized"] | false;
      String paymentStatus = doc["paymentStatus"].as<String>();
      
      if (isPaid || paymentStatus == "PAID") {
        Serial.println("✅ Paiement détecté !");
        return true;
      }
    }
  }
  
  http.end();
  return isPaid;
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

// ============= SONS =============
void beep(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(100);
    digitalWrite(BUZZER_PIN, LOW);
    delay(100);
  }
}

void beepError() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(300);
    digitalWrite(BUZZER_PIN, LOW);
    delay(200);
  }
}
