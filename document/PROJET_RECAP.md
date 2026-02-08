# 🎯 ParkWise - Récapitulatif Complet du Projet

## 📊 Vue d'ensemble de l'architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  ESP32-CAM      │         │   Backend        │         │  Microservice   │
│  (Entrée/Sortie)│ ◄────► │   Spring Boot    │ ◄────► │  OCR Python     │
│                 │  HTTP   │   Port 8085      │  HTTP   │  Port 5000      │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │   PostgreSQL     │
                            │   Base de données│
                            └──────────────────┘
                                     ▲
                                     │
                            ┌──────────────────┐
                            │   Frontend       │
                            │   React + Vite   │
                            │   Port 5173      │
                            └──────────────────┘
```

---

## 🔄 Flux complet du système

### 1️⃣ ENTRÉE (Portail d'entrée)

```
1. ESP32-CAM détecte un véhicule (capteur ultrason)
2. ESP32-CAM capture une photo de la plaque
3. ESP32-CAM envoie l'image au Backend via POST /api/gate/entry
4. Backend transfère l'image au Microservice OCR Python
5. OCR Python reconnaît la plaque et retourne le résultat
6. Backend crée une ParkingSession en BD (statut: ACTIVE)
7. Backend retourne l'autorisation à l'ESP32-CAM
8. ESP32-CAM ouvre la barrière pendant 5 secondes
9. ESP32-CAM ferme la barrière
```

**Données stockées en BD:**
- ID session (UUID)
- Plaque d'immatriculation
- Heure d'entrée
- Statut: ACTIVE
- ID portail d'entrée

---

### 2️⃣ SORTIE (Portail de sortie)

```
1. ESP32-CAM détecte un véhicule
2. ESP32-CAM capture une photo de la plaque
3. ESP32-CAM envoie l'image au Backend via POST /api/gate/exit
4. Backend transfère l'image au Microservice OCR Python
5. OCR Python reconnaît la plaque
6. Backend recherche la ParkingSession active pour cette plaque
7. Backend calcule:
   - Durée de stationnement (en minutes)
   - Montant à payer = (durée / 60) × 500 FCFA
8. Backend met à jour la session:
   - Heure de sortie
   - Montant calculé
   - Statut: PAYMENT_PENDING
9. Backend retourne à l'ESP32:
   - authorized: false
   - action: "WAIT_PAYMENT"
   - amountDue: montant en FCFA
   - sessionId: pour référence
10. ESP32-CAM affiche "Paiement requis: XXX FCFA"
11. ESP32-CAM commence le polling (vérification toutes les 5 secondes)
```

---

### 3️⃣ PAIEMENT (Terminal/Frontend)

```
1. Utilisateur voit le montant à payer sur l'écran
2. Utilisateur effectue le paiement via:
   - Terminal de paiement physique
   - Application mobile
   - Interface web (frontend React)
3. Frontend/Terminal envoie POST /api/payment/process avec:
   - sessionId
   - modePaiement (MOBILE_MONEY, CARD, CASH)
4. Backend crée un Payment en BD
5. Backend met à jour la ParkingSession:
   - Statut: PAID
   - Lien vers le Payment
6. Backend retourne succès au frontend
```

---

### 4️⃣ OUVERTURE APRÈS PAIEMENT

```
1. ESP32-CAM fait un polling GET /api/payment/status/{sessionId}
2. Backend vérifie le statut de la session
3. Si statut = PAID:
   - Backend retourne authorized: true
   - ESP32-CAM reçoit la confirmation
   - ESP32-CAM ouvre la barrière
   - ESP32-CAM attend 5 secondes
   - ESP32-CAM ferme la barrière
4. Backend met à jour le statut final: EXITED
```

---

## 💾 Structure de la base de données

### Table: `parking_session`
| Champ | Type | Description |
|-------|------|-------------|
| id | UUID | Identifiant unique |
| license_plate | VARCHAR | Plaque d'immatriculation |
| entry_time | TIMESTAMP | Heure d'entrée |
| exit_time | TIMESTAMP | Heure de sortie |
| amount | DECIMAL | Montant à payer (FCFA) |
| status | ENUM | ACTIVE, PAYMENT_PENDING, PAID, EXITED |
| entry_gate_id | VARCHAR | ID portail d'entrée |
| exit_gate_id | VARCHAR | ID portail de sortie |
| parking_id | UUID | Référence au parking |
| user_id | UUID | Utilisateur (optionnel) |
| payment_id | UUID | Référence au paiement |

### Table: `payment`
| Champ | Type | Description |
|-------|------|-------------|
| id | UUID | Identifiant unique |
| user_id | UUID | Utilisateur |
| amount | DECIMAL | Montant payé |
| mode_paiement | ENUM | MTN_MOMO, ORANGE_MONEY, MOBILE_MONEY, CARD, CASH |
| payment_status | ENUM | COMPLETED, PENDING, FAILED |

---

## 🛠️ Technologies utilisées

### Backend (Spring Boot)
- **Java 21**
- **Spring Boot 4.0.0** (probablement 3.x en réalité)
- **Spring Security** - Authentification
- **Spring Data JPA** - ORM
- **PostgreSQL** - Base de données
- **WebSocket** - Communication temps réel
- **OpenAPI/Swagger** - Documentation API
- **Lombok** - Réduction boilerplate

### Frontend (React)
- **React 18.3.1**
- **TypeScript**
- **Vite 6.3.5** - Build tool
- **Radix UI** - Composants accessibles
- **Recharts** - Graphiques
- **React Router** - Navigation
- **Axios** - Requêtes HTTP

### Microservice OCR (Python)
- **FastAPI 0.104.1** - Framework web
- **EasyOCR 1.7.1** - Reconnaissance de texte
- **OpenCV 4.8.1** - Traitement d'images
- **NumPy 1.24.3** - Calculs matriciels
- **Pillow 10.1.0** - Manipulation d'images
- **Uvicorn** - Serveur ASGI

### ESP32-CAM (Arduino C++)
- **ESP32-CAM** - Module caméra
- **WiFi** - Connexion réseau
- **HTTPClient** - Requêtes HTTP
- **ArduinoJson** - Parsing JSON
- **ESP32Servo** - Contrôle servo moteur

---

## 📁 Structure des fichiers créés/modifiés

### Backend
```
backend/src/main/java/com/kairos/backend_SmartParking/
├── controllers/
│   ├── GateController.java          ✅ CRÉÉ
│   └── PaymentController.java       ✅ CRÉÉ
├── services/
│   ├── GateService.java             ✅ MODIFIÉ (logique complète)
│   ├── PaymentService.java          ✅ CRÉÉ
│   └── PlateRecognitionService.java ✅ MODIFIÉ (ajout multipart)
├── dto/
│   └── GateResponse.java            ✅ MODIFIÉ (méthodes factory)
├── enums/
│   └── ModePaiement.java            ✅ MODIFIÉ (ajout modes)
└── entities/
    ├── ParkingSession.java          ✅ EXISTANT (utilisé)
    └── Payment.java                 ✅ EXISTANT (utilisé)
```

### Documentation
```
document/
├── API_ESP32_GUIDE.md               ✅ CRÉÉ
├── ESP32_CAM_ENTRY_CODE.ino         ✅ CRÉÉ
├── ESP32_CAM_EXIT_CODE.ino          ✅ CRÉÉ
└── PROJET_RECAP.md                  ✅ CE FICHIER
```

---

## 🚀 Comment démarrer le système

### 1. Démarrer PostgreSQL
```bash
# Vérifier que PostgreSQL tourne
sudo systemctl status postgresql
```

### 2. Démarrer le Microservice OCR Python
```bash
cd "Micro Service OCR"
python main.py

# Devrait afficher:
# ✅ Modèle EasyOCR chargé avec succès
# INFO:     Uvicorn running on http://0.0.0.0:5000
```

### 3. Démarrer le Backend Spring Boot
```bash
cd backend
./mvnw spring-boot:run

# Ou avec Maven installé:
mvn spring-boot:run

# Devrait afficher:
# Started BackendSmartParkingApplication in X seconds
# Tomcat started on port(s): 8085
```

### 4. Démarrer le Frontend React (optionnel)
```bash
cd frontend
npm run dev

# Devrait afficher:
# VITE ready in XXX ms
# ➜  Local:   http://localhost:5173/
```

### 5. Tester avec curl
```bash
# Test santé du backend
curl http://localhost:8085/api/gate/health

# Test santé de l'OCR
curl http://localhost:5000/health

# Test entrée (avec une vraie image)
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@test_plate.jpg" \
  -F "gateId=GATE_ENTRY_1"
```

---

## 🧪 Scénario de test complet

### Test 1: Entrée d'un véhicule
```bash
# 1. Envoyer une image de plaque
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@plaque_AB123CD.jpg" \
  -F "gateId=GATE_ENTRY_1"

# Réponse attendue:
{
  "authorized": true,
  "action": "OPEN_GATE",
  "licensePlate": "AB-123-CD",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  ...
}

# ✅ Session créée en BD avec statut ACTIVE
```

### Test 2: Sortie et calcul du montant
```bash
# 2. Attendre quelques minutes, puis envoyer image de sortie
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@plaque_AB123CD.jpg" \
  -F "gateId=GATE_EXIT_1"

# Réponse attendue:
{
  "authorized": false,
  "action": "WAIT_PAYMENT",
  "amountDue": 250,
  "durationMinutes": 30,
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  ...
}

# ✅ Session mise à jour: statut PAYMENT_PENDING, montant calculé
```

### Test 3: Simulation du paiement
```bash
# 3. Simuler le paiement
curl -X POST http://localhost:8085/api/payment/simulate/550e8400-e29b-41d4-a716-446655440000

# Réponse:
{
  "success": true,
  "message": "Paiement simulé avec succès"
}

# ✅ Session mise à jour: statut PAID
# ✅ Payment créé en BD
```

### Test 4: Vérification du paiement (ESP32)
```bash
# 4. Vérifier le statut (comme le ferait l'ESP32)
curl http://localhost:8085/api/payment/status/550e8400-e29b-41d4-a716-446655440000

# Réponse:
{
  "authorized": true,
  "action": "OPEN_GATE",
  "paymentStatus": "PAID",
  ...
}

# ✅ ESP32 peut ouvrir la barrière
```

---

## 💰 Calcul de la tarification

### Formule
```
montant_fcfa = CEIL((durée_minutes / 60) × 500)
```

### Exemples
| Durée | Calcul | Montant |
|-------|--------|---------|
| 5 min | (5/60) × 500 = 41.67 | **42 FCFA** |
| 15 min | (15/60) × 500 = 125 | **125 FCFA** |
| 30 min | (30/60) × 500 = 250 | **250 FCFA** |
| 1h | (60/60) × 500 = 500 | **500 FCFA** |
| 1h 30min | (90/60) × 500 = 750 | **750 FCFA** |
| 2h | (120/60) × 500 = 1000 | **1000 FCFA** |
| 3h 45min | (225/60) × 500 = 1875 | **1875 FCFA** |

---

## 🔐 Sécurité (À implémenter en production)

### Recommandations
1. **Authentification ESP32**
   - Ajouter une API Key pour chaque ESP32
   - Valider la clé dans un filtre Spring Security

2. **HTTPS**
   - Activer SSL/TLS pour toutes les communications
   - Certificat Let's Encrypt gratuit

3. **Rate Limiting**
   - Limiter le nombre de requêtes par IP
   - Éviter les abus

4. **Validation des images**
   - Vérifier la taille (max 5MB)
   - Vérifier le format (JPEG, PNG uniquement)
   - Scanner pour malware

5. **Logs d'audit**
   - Enregistrer toutes les transactions
   - Horodatage précis
   - Traçabilité complète

---

## 📊 Endpoints API disponibles

### Portails (ESP32)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/gate/entry` | Traiter une entrée |
| POST | `/api/gate/exit` | Traiter une sortie |
| GET | `/api/gate/health` | Santé du service |

### Paiements
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/payment/process` | Traiter un paiement |
| POST | `/api/payment/simulate/{id}` | Simuler un paiement |
| GET | `/api/payment/status/{id}` | Vérifier statut |

### OCR Python
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/` | Info du service |
| GET | `/health` | Santé du service |
| POST | `/api/recognize` | Reconnaître une plaque |
| POST | `/api/batch-recognize` | Lot d'images |
| GET | `/api/stats` | Statistiques |

---

## 🎨 Prochaines étapes (Frontend)

### Interface de paiement à créer
1. **Page de paiement**
   - Affichage du montant
   - Choix du mode de paiement
   - Simulation de terminal de paiement
   - Animation de traitement

2. **Dashboard en temps réel**
   - Liste des sessions actives
   - Graphiques de revenus
   - Taux d'occupation

3. **Historique**
   - Liste des transactions
   - Filtres par date
   - Export CSV/PDF

---

## 🐛 Dépannage

### Problème: "Service OCR indisponible"
**Solution:**
```bash
# Vérifier que Python tourne
curl http://localhost:5000/health

# Redémarrer si nécessaire
cd "Micro Service OCR"
python main.py
```

### Problème: "Plaque non reconnue"
**Causes possibles:**
- Image floue
- Mauvais éclairage
- Plaque sale
- Format non supporté

**Solution:**
- Améliorer l'éclairage (LED)
- Nettoyer la lentille de la caméra
- Ajuster les paramètres OCR dans `main.py`

### Problème: ESP32 ne se connecte pas au WiFi
**Solution:**
```cpp
// Vérifier les credentials
const char* ssid = "VOTRE_SSID";  // ← Vérifier
const char* password = "VOTRE_PASS";  // ← Vérifier

// Vérifier la portée du signal
// Rapprocher l'ESP32 du routeur
```

---

## 📈 Améliorations futures

### Court terme
- [ ] Interface de paiement React
- [ ] Notifications WebSocket en temps réel
- [ ] Dashboard administrateur
- [ ] Gestion multi-parkings

### Moyen terme
- [ ] Application mobile (React Native)
- [ ] Intégration vraie passerelle de paiement
- [ ] Système de réservation
- [ ] Détection de fraude

### Long terme
- [ ] Machine Learning pour améliorer l'OCR
- [ ] Analyse prédictive d'occupation
- [ ] Intégration avec systèmes de navigation (Waze, Google Maps)
- [ ] API publique pour développeurs tiers

---

## 📞 Support

Pour toute question sur l'implémentation:
1. Consulter la documentation API: `document/API_ESP32_GUIDE.md`
2. Vérifier les logs du backend: `backend/logs/`
3. Vérifier les logs OCR: `Micro Service OCR/ocr_service.log`

---

**Projet:** ParkWise Smart Parking System  
**Version:** 1.0.0  
**Date:** 2026-02-07  
**Auteur:** Équipe ParkWise
