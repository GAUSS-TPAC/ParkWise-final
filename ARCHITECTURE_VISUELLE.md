# 🎨 ARCHITECTURE VISUELLE DU SYSTÈME

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                    SYSTÈME DE PARKING INTELLIGENT                         ║
║                  Reconnaissance Automatique de Plaques                    ║
╚═══════════════════════════════════════════════════════════════════════════╝


                              ┌─────────────────┐
                              │   ESP32-CAM     │
                              │   📸 Caméra     │
                              └────────┬────────┘
                                       │
                                       │ Image (JPEG/PNG)
                                       │ multipart/form-data
                                       ▼
                    ┌──────────────────────────────────────┐
                    │     SPRING BOOT BACKEND (8085)       │
                    │  ☕ Java 17 + Spring Boot 3.x        │
                    │                                      │
                    │  ┌────────────────────────────────┐  │
                    │  │   GateController.java          │  │
                    │  │   POST /api/gate/entry         │  │
                    │  │   POST /api/gate/exit          │  │
                    │  └───────────┬────────────────────┘  │
                    │              │                       │
                    │              ▼                       │
                    │  ┌────────────────────────────────┐  │
                    │  │   GateService.java             │  │
                    │  │   - Orchestration logique      │  │
                    │  │   - Création ParkingSession    │  │
                    │  │   - Calcul tarifs              │  │
                    │  └───────────┬────────────────────┘  │
                    │              │                       │
                    │              ▼                       │
                    │  ┌────────────────────────────────┐  │
                    │  │ PlateRecognitionService.java   │  │
                    │  │ - Communication HTTP           │  │
                    │  │ - Conversion multipart         │  │
                    │  └───────────┬────────────────────┘  │
                    └──────────────┼───────────────────────┘
                                   │
                                   │ HTTP POST
                                   │ /api/recognize
                                   │ (image + direction)
                                   ▼
                    ┌──────────────────────────────────────┐
                    │   PYTHON OCR MICROSERVICE (5000)     │
                    │   🐍 Python 3.10 + FastAPI           │
                    │                                      │
                    │  ┌────────────────────────────────┐  │
                    │  │   main.py                      │  │
                    │  │   POST /api/recognize          │  │
                    │  │   GET /health                  │  │
                    │  └───────────┬────────────────────┘  │
                    │              │                       │
                    │              ▼                       │
                    │  ┌────────────────────────────────┐  │
                    │  │   TRAITEMENT IMAGE             │  │
                    │  │   1. Grayscale                 │  │
                    │  │   2. Filtre bilatéral          │  │
                    │  │   3. Égalisation histogramme   │  │
                    │  └───────────┬────────────────────┘  │
                    │              │                       │
                    │              ▼                       │
                    │  ┌────────────────────────────────┐  │
                    │  │   EASYOCR                      │  │
                    │  │   - Langues: FR + EN           │  │
                    │  │   - Decoder: beamsearch        │  │
                    │  │   - Filtrage 6-9 caractères    │  │
                    │  └───────────┬────────────────────┘  │
                    │              │                       │
                    └──────────────┼───────────────────────┘
                                   │
                                   │ JSON Response
                                   │ {license_plate: "AB123CD",
                                   │  confidence: 0.95}
                                   ▼
                    ┌──────────────────────────────────────┐
                    │     SPRING BOOT BACKEND              │
                    │                                      │
                    │  ┌────────────────────────────────┐  │
                    │  │   GateService.java             │  │
                    │  │   1. Vérifie duplication       │  │
                    │  │   2. Cherche réservation       │  │
                    │  │   3. Trouve place libre        │  │
                    │  │   4. CRÉE ParkingSession       │  │
                    │  │      - licensePlate: AB123CD   │  │
                    │  │      - entryTime: NOW()        │  │
                    │  │      - status: ACTIVE          │  │
                    │  │      - parking: Place A1       │  │
                    │  └───────────┬────────────────────┘  │
                    └──────────────┼───────────────────────┘
                                   │
                    ┌──────────────┴────────────┬──────────────────┐
                    │                           │                  │
                    ▼                           ▼                  ▼
        ┌───────────────────┐      ┌──────────────────┐  ┌─────────────────┐
        │   POSTGRESQL      │      │   WEBSOCKET      │  │  RESPONSE       │
        │   Database        │      │   Notifications  │  │  to ESP32       │
        │                   │      │                  │  │                 │
        │ ┌───────────────┐ │      │ ┌──────────────┐ │  │ {authorized:    │
        │ │ ParkingSession│ │      │ │ Gate Events  │ │  │  true,          │
        │ │ ─────────────│ │      │ │ Stats Update │ │  │  sessionId,     │
        │ │ id: UUID      │ │      │ └──────┬───────┘ │  │  licensePlate}  │
        │ │ licensePlate  │ │      └────────┼─────────┘  └─────────────────┘
        │ │ entryTime     │ │               │
        │ │ status: ACTIVE│ │               ▼
        │ │ parking: A1   │ │    ┌──────────────────────┐
        │ └───────────────┘ │    │   REACT FRONTEND     │
        └───────────────────┘    │   (Port 3000)        │
                                 │                      │
                                 │ ┌──────────────────┐ │
                                 │ │  Gate Monitor    │ │
                                 │ │  Dashboard       │ │
                                 │ │  Real-time view  │ │
                                 │ └──────────────────┘ │
                                 └──────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                           FLUX D'ENTRÉE DÉTAILLÉ                          ║
╚═══════════════════════════════════════════════════════════════════════════╝

1️⃣  ESP32-CAM capture image de plaque
                ↓
2️⃣  POST /api/gate/entry (image)
                ↓
3️⃣  GateController → GateService
                ↓
4️⃣  PlateRecognitionService → Python OCR (HTTP)
                ↓
5️⃣  Python OCR traite l'image
    - Prétraitement (grayscale, filtrage, contraste)
    - EasyOCR reconnaît le texte
    - Filtre les résultats (6-9 caractères)
    - Retourne: {success: true, license_plate: "AB123CD", confidence: 0.95}
                ↓
6️⃣  GateService reçoit la plaque
    - Vérifie que le véhicule n'est pas déjà présent
    - Cherche une réservation active
    - Trouve une place libre (ou réservée)
                ↓
7️⃣  Création ParkingSession
    session = new ParkingSession()
    session.setLicensePlate("AB123CD")    ← OCR
    session.setEntryTime(LocalDateTime.now())
    session.setStatus(ACTIVE)
    session.setParking(parkingSpot)
    session.setEntryGateId("GATE_ENTRY_1")
                ↓
8️⃣  Sauvegarde en base de données PostgreSQL
                ↓
9️⃣  Notification WebSocket → Frontend
                ↓
🔟  Réponse à ESP32: {authorized: true, sessionId, licensePlate}
                ↓
1️⃣1️⃣  Barrière s'ouvre automatiquement ✅


╔═══════════════════════════════════════════════════════════════════════════╗
║                          TECHNOLOGIES UTILISÉES                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

┌─────────────────────┬──────────────────────────────────────────────────┐
│ COMPOSANT           │ TECHNOLOGIES                                     │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Backend             │ ☕ Java 17, Spring Boot 3.x, Spring Data JPA    │
│                     │    RestTemplate, WebSocket                       │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Microservice OCR    │ 🐍 Python 3.10, FastAPI, Uvicorn                │
│                     │    EasyOCR, OpenCV, NumPy                        │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Base de données     │ 🐘 PostgreSQL                                    │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Frontend            │ ⚛️  React, TypeScript, Vite                      │
│                     │    WebSocket client                              │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Communication       │ 🌐 HTTP/REST, WebSocket, JSON                    │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Hardware (simulé)   │ 📸 ESP32-CAM (simulation Python)                 │
└─────────────────────┴──────────────────────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                         PORTS ET ENDPOINTS                                ║
╚═══════════════════════════════════════════════════════════════════════════╝

┌─────────────────────┬──────────────────────────────────────────────────┐
│ SERVICE             │ PORT & ENDPOINTS                                 │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Spring Boot Backend │ 🌐 http://localhost:8085                         │
│                     │    POST /api/gate/entry                          │
│                     │    POST /api/gate/exit                           │
│                     │    GET  /api/gate/health                         │
│                     │    GET  /api/gate/entry/active/{plate}           │
├─────────────────────┼──────────────────────────────────────────────────┤
│ Python OCR          │ 🌐 http://localhost:5000                         │
│                     │    POST /api/recognize                           │
│                     │    GET  /health                                  │
│                     │    GET  /docs (Swagger)                          │
├─────────────────────┼──────────────────────────────────────────────────┤
│ React Frontend      │ 🌐 http://localhost:3000                         │
│                     │    WebSocket: ws://localhost:8085/ws             │
├─────────────────────┼──────────────────────────────────────────────────┤
│ PostgreSQL          │ 🌐 localhost:5432                                │
│                     │    Database: parkwise                            │
└─────────────────────┴──────────────────────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                      STRUCTURE DES DONNÉES                                ║
╚═══════════════════════════════════════════════════════════════════════════╝

ParkingSession (Table PostgreSQL)
┌────────────────────────────────────────────────────────────────────────┐
│ Field           │ Type              │ Description                      │
├─────────────────┼───────────────────┼──────────────────────────────────┤
│ id              │ UUID              │ Identifiant unique               │
│ licensePlate    │ String            │ 🚗 Numéro extrait par OCR        │
│ entryTime       │ LocalDateTime     │ ⏰ Heure d'entrée automatique    │
│ exitTime        │ LocalDateTime     │ ⏰ Heure de sortie               │
│ status          │ Enum              │ ACTIVE, PAYMENT_PENDING, PAID... │
│ parking         │ Parking (FK)      │ 🅿️  Place attribuée              │
│ amount          │ BigDecimal        │ 💰 Montant calculé (500 FCFA/h)  │
│ entryGateId     │ String            │ 🚪 ID portail d'entrée           │
│ exitGateId      │ String            │ 🚪 ID portail de sortie          │
│ userId          │ UUID              │ 👤 Utilisateur (optionnel)       │
│ payment         │ Payment (FK)      │ 💳 Paiement associé              │
└─────────────────┴───────────────────┴──────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                      STATUTS DE SESSION                                   ║
╚═══════════════════════════════════════════════════════════════════════════╝

┌─────────────────────┬──────────────────────────────────────────────────┐
│ STATUT              │ DESCRIPTION                                      │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 🟢 ACTIVE           │ Véhicule dans le parking                        │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 🟡 PAYMENT_PENDING  │ En attente de paiement                          │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 🟢 PAID             │ Paiement effectué, peut sortir                  │
├─────────────────────┼──────────────────────────────────────────────────┤
│ ⚪ EXITED           │ Véhicule sorti, session terminée                │
└─────────────────────┴──────────────────────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                    MÉTRIQUES DE PERFORMANCE                               ║
╚═══════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────┬──────────────────────────────────────────┐
│ OPÉRATION                   │ TEMPS MOYEN                              │
├─────────────────────────────┼──────────────────────────────────────────┤
│ OCR Python seul             │ ⏱️  200-500 ms                           │
├─────────────────────────────┼──────────────────────────────────────────┤
│ Requête complète (Entry)    │ ⏱️  500-1500 ms                          │
│   - OCR                     │     200-500 ms                           │
│   - Logique métier          │     100-300 ms                           │
│   - Base de données         │     50-200 ms                            │
│   - Notification WebSocket  │     50-100 ms                            │
├─────────────────────────────┼──────────────────────────────────────────┤
│ Requête complète (Exit)     │ ⏱️  300-1000 ms                          │
└─────────────────────────────┴──────────────────────────────────────────┘


╔═══════════════════════════════════════════════════════════════════════════╗
║                         FICHIERS CRÉÉS                                    ║
╚═══════════════════════════════════════════════════════════════════════════╝

📄 Documentation
├── RESUME_EXECUTIF.md                    ← 📋 COMMENCEZ ICI
├── GUIDE_DEMARRAGE_RAPIDE.md             ← 🚀 TESTS RAPIDES
├── COMMANDES_ESSENTIELLES.md             ← 💡 AIDE-MÉMOIRE
└── document/
    ├── ANALYSE_OCR_ET_PROCEDURE_TEST.md  ← 📖 ANALYSE COMPLÈTE
    └── README.md                         ← 📚 INDEX

🐍 Scripts de Test
├── test_complete_flow.py                 ← 🧪 TESTS AUTOMATIQUES
├── simulate_esp32.py                     ← 📸 SIMULATION ESP32
└── start_ocr_service.sh                  ← 🚀 DÉMARRAGE OCR


╔═══════════════════════════════════════════════════════════════════════════╗
║                    COMMANDES DE DÉMARRAGE                                 ║
╚═══════════════════════════════════════════════════════════════════════════╝

1️⃣  Démarrer le microservice Python OCR
    $ ./start_ocr_service.sh

2️⃣  Tester le système complet
    $ python test_complete_flow.py --auto

3️⃣  Vérifier les résultats
    $ psql -U postgres -d parkwise -c "SELECT * FROM parking_session ORDER BY entry_time DESC LIMIT 5;"


╔═══════════════════════════════════════════════════════════════════════════╗
║                          RÉSULTAT ATTENDU                                 ║
╚═══════════════════════════════════════════════════════════════════════════╝

✅ Service Python OCR démarré
✅ Modèle EasyOCR chargé
✅ Backend Spring Boot connecté
✅ Image envoyée au portail d'entrée
✅ OCR reconnaît la plaque: "AB123CD"
✅ ParkingSession créée en base de données
✅ Place de parking attribuée
✅ Notification WebSocket envoyée
✅ Barrière s'ouvre automatiquement

🎉 SYSTÈME OPÉRATIONNEL ! 🎉
```
