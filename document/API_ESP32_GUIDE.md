# 🚗 ParkWise - API Documentation ESP32-CAM

## 📋 Vue d'ensemble

Cette API permet la gestion automatisée d'un parking intelligent avec reconnaissance de plaques d'immatriculation via ESP32-CAM.

## 🔄 Flux complet

### 1️⃣ ENTRÉE (Portail d'entrée)

```
ESP32-CAM (Entrée) → Backend → Microservice OCR → Backend → ESP32-CAM
```

**Endpoint:** `POST /api/gate/entry`

**Requête (multipart/form-data):**
```bash
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@plaque.jpg" \
  -F "gateId=GATE_ENTRY_1"
```

**Réponse (200 OK - Autorisation accordée):**
```json
{
  "authorized": true,
  "action": "OPEN_GATE",
  "message": "Bienvenue ! Barrière ouverte.",
  "licensePlate": "AB-123-CD",
  "confidence": 0.95,
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "paymentStatus": "NOT_REQUIRED",
  "processingTimeMs": 450,
  "timestamp": "2026-02-07T20:30:15"
}
```

**Actions ESP32:**
- Si `authorized == true` → Ouvrir la barrière
- Stocker `sessionId` pour référence future

---

### 2️⃣ SORTIE (Portail de sortie)

**Endpoint:** `POST /api/gate/exit`

**Requête:**
```bash
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@plaque.jpg" \
  -F "gateId=GATE_EXIT_1"
```

**Réponse (402 PAYMENT_REQUIRED - Paiement requis):**
```json
{
  "authorized": false,
  "action": "WAIT_PAYMENT",
  "message": "Veuillez effectuer le paiement de 2500 FCFA",
  "licensePlate": "AB-123-CD",
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "amountDue": 2500,
  "durationMinutes": 125,
  "paymentStatus": "PENDING",
  "processingTimeMs": 320,
  "timestamp": "2026-02-07T22:35:20"
```

**Actions ESP32:**
- Si `action == "WAIT_PAYMENT"` → Garder barrière fermée
- Afficher montant: `amountDue` FCFA
- Attendre confirmation de paiement

---

### 3️⃣ PAIEMENT (Terminal/Frontend)

**Endpoint:** `POST /api/payment/process`

**Requête (JSON):**
```json
{
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "modePaiement": "MOBILE_MONEY",
  "userId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Réponse (200 OK):**
```json
{
  "success": true,
  "message": "Paiement effectué avec succès",
  "paymentId": "789e4567-e89b-12d3-a456-426614174999",
  "amount": "2500 FCFA",
  "timestamp": "2026-02-07T22:36:45"
}
```

---

### 4️⃣ VÉRIFICATION PAIEMENT (ESP32 polling)

**Endpoint:** `GET /api/payment/status/{sessionId}`

**Requête:**
```bash
curl http://localhost:8085/api/payment/status/123e4567-e89b-12d3-a456-426614174000
```

**Réponse (200 OK - Paiement confirmé):**
```json
{
  "authorized": true,
  "action": "OPEN_GATE",
  "message": "Paiement confirmé. Bonne route !",
  "licensePlate": "AB-123-CD",
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "paymentStatus": "PAID",
  "timestamp": "2026-02-07T22:37:00"
}
```

**Actions ESP32:**
- Si `authorized == true` → Ouvrir la barrière de sortie
- Fermer après passage du véhicule

---

## 💰 Tarification

- **Taux horaire:** 500 FCFA/heure
- **Calcul:** Proportionnel à la minute
- **Formule:** `montant = (durée_minutes / 60) × 500 FCFA`
- **Arrondi:** Au FCFA supérieur

**Exemples:**
- 30 minutes → 250 FCFA
- 1 heure → 500 FCFA
- 2h 15min → 1125 FCFA
- 5 minutes → 42 FCFA

---

## 🔧 Endpoints supplémentaires

### Health Check
```bash
GET /api/gate/health
```

### Simulation paiement rapide (tests)
```bash
POST /api/payment/simulate/{sessionId}
```

---

## 🎯 Codes de statut HTTP

| Code | Signification | Action ESP32 |
|------|---------------|--------------|
| 200 | Succès - Autorisation accordée | Ouvrir barrière |
| 402 | Paiement requis | Attendre paiement |
| 403 | Accès refusé | Garder fermé |
| 404 | Session introuvable | Erreur |
| 500 | Erreur serveur | Réessayer |

---

## 📡 Configuration ESP32

### Variables à configurer:
```cpp
const char* BACKEND_URL = "http://192.168.1.100:8085";
const char* ENTRY_ENDPOINT = "/api/gate/entry";
const char* EXIT_ENDPOINT = "/api/gate/exit";
const char* PAYMENT_STATUS_ENDPOINT = "/api/payment/status/";
```

### Logique de polling (sortie):
```cpp
// Après avoir reçu WAIT_PAYMENT
while (!authorized) {
  delay(5000); // Attendre 5 secondes
  checkPaymentStatus(sessionId);
  if (paymentConfirmed) {
    openGate();
    break;
  }
}
```

---

## 🐍 Microservice OCR Python

**URL:** `http://localhost:5000`

**Endpoint utilisé:** `POST /api/recognize`

**Format:** multipart/form-data (fichier image)

**Réponse:**
```json
{
  "success": true,
  "license_plate": "AB-123-CD",
  "confidence": 0.95,
  "processing_time_ms": 250,
  "direction": "ENTRY",
  "message": "Reconnaissance réussie"
}
```

---

## 🚀 Démarrage

### 1. Démarrer le microservice OCR
```bash
cd "Micro Service OCR"
python main.py
```

### 2. Démarrer le backend Spring Boot
```bash
cd backend
./mvnw spring-boot:run
```

### 3. Tester avec curl
```bash
# Test entrée
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@test_plate.jpg"

# Test sortie
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@test_plate.jpg"
```

---

## 📊 Base de données

### Tables principales:
- `parking_session` - Sessions de stationnement
- `payment` - Paiements effectués
- `parking` - Informations des parkings

### Statuts de session:
- `ACTIVE` - Véhicule dans le parking
- `PAYMENT_PENDING` - En attente de paiement
- `PAID` - Paiement effectué
- `EXITED` - Véhicule sorti

---

## 🔐 Sécurité (À implémenter)

- [ ] Authentification API pour ESP32 (API Key)
- [ ] Rate limiting
- [ ] Validation des images (taille, format)
- [ ] Logs d'audit
- [ ] HTTPS en production

---

## 📝 Notes importantes

1. **Microservice OCR doit être démarré AVANT le backend**
2. **Port backend:** 8085 (configurable dans application.properties)
3. **Port OCR:** 5000 (configurable dans main.py)
4. **Format images:** JPEG, PNG (max 5MB recommandé)
5. **Timeout OCR:** 5 secondes par défaut

---

## 🐛 Dépannage

### Erreur "Service OCR indisponible"
→ Vérifier que le microservice Python tourne sur port 5000

### Erreur "Plaque non reconnue"
→ Vérifier la qualité de l'image (résolution, éclairage)

### Erreur "Session introuvable"
→ Vérifier que le sessionId est correct et que la session existe en BD

---

Créé le 2026-02-07 pour ParkWise Smart Parking System
