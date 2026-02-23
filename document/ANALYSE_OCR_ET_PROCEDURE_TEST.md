# 📋 ANALYSE DU MICROSERVICE OCR ET PROCÉDURE DE TEST

## 📊 ANALYSE DE L'ARCHITECTURE ACTUELLE

### 🏗️ Architecture Globale

```
┌─────────────┐         ┌──────────────┐         ┌─────────────────┐
│  ESP32-CAM  │ ──────> │  Spring Boot │ ──────> │  Python OCR     │
│  (Portail)  │  Image  │   Backend    │  HTTP   │  Microservice   │
└─────────────┘         └──────────────┘         └─────────────────┘
                              │
                              ▼
                        ┌──────────────┐
                        │   Database   │
                        │  PostgreSQL  │
                        └──────────────┘
```

### 🔍 Flux de Traitement ENTRÉE

1. **ESP32-CAM** capture une image de plaque d'immatriculation
2. **POST** `/api/gate/entry` avec l'image (multipart/form-data)
3. **GateController** reçoit la requête
4. **GateService.processEntry()** orchestre le traitement :
   - Appelle **PlateRecognitionService.recognizePlateFromFile()**
   - Envoie l'image au microservice Python OCR via HTTP
5. **Microservice Python** (FastAPI) :
   - Endpoint : `POST /api/recognize`
   - Utilise **EasyOCR** pour extraire le texte
   - Prétraitement d'image (grayscale, filtrage, amélioration contraste)
   - Retourne : `{success, license_plate, confidence, processing_time_ms}`
6. **GateService** continue :
   - Vérifie si le véhicule n'est pas déjà dans le parking
   - Cherche une réservation active pour cette plaque
   - Si réservation : utilise la place réservée
   - Sinon : trouve la première place libre
   - **Crée une ParkingSession** avec :
     - `licensePlate` : numéro extrait par OCR
     - `entryTime` : LocalDateTime.now()
     - `status` : ACTIVE
     - `parking` : place attribuée
     - `entryGateId` : ID du portail
7. **Sauvegarde** la session en base de données
8. **Retourne** une réponse d'autorisation à l'ESP32
9. **Notification WebSocket** pour le dashboard en temps réel

---

## 🐍 ANALYSE DU MICROSERVICE PYTHON OCR

### 📁 Fichier Principal : `main.py`

**Localisation** : `/Micro Service OCR/main.py`

**Technologies** :
- **FastAPI** : Framework web moderne et rapide
- **EasyOCR** : Bibliothèque de reconnaissance optique de caractères
- **OpenCV (cv2)** : Traitement d'image
- **NumPy** : Manipulation de tableaux

**Endpoints** :

#### 1. `GET /health`
- Vérification de l'état du service
- Retourne : `{status, service, model_loaded}`

#### 2. `POST /api/recognize`
- **Paramètres** :
  - `file` : Image (JPEG/PNG) - multipart/form-data
  - `direction` : "ENTRY" ou "EXIT" (optionnel, pour logging)
- **Processus** :
  1. Validation du type de fichier
  2. Lecture et conversion en numpy array
  3. **Prétraitement** :
     - Conversion en niveaux de gris
     - Filtre bilatéral (réduction bruit)
     - Égalisation d'histogramme (amélioration contraste)
  4. **Reconnaissance OCR** avec EasyOCR :
     - Langues : Anglais + Français
     - Decoder : beamsearch (plus précis)
     - Seuils ajustés pour plaques
  5. **Filtrage des résultats** :
     - Longueur entre 6 et 9 caractères
     - Suppression espaces et tirets
     - Sélection du résultat avec la meilleure confiance
  6. **Retour** :
     ```json
     {
       "success": true,
       "license_plate": "AB123CD",
       "confidence": 0.95,
       "processing_time_ms": 234.56,
       "direction": "ENTRY",
       "message": "Reconnaissance réussie"
     }
     ```

#### 3. `POST /api/batch-recognize`
- Reconnaissance multiple (pour traitement par lot)

**Configuration** :
- **Port** : 5000
- **Host** : 0.0.0.0 (accessible depuis le réseau)
- **GPU** : Désactivé (peut être activé si disponible)
- **Modèles** : Stockés dans `./models/`
- **CORS** : Autorise `localhost:8085` (Spring Boot) et `localhost:3000` (React)

---

## ☕ ANALYSE DU BACKEND SPRING BOOT

### 📁 Services Clés

#### 1. **PlateRecognitionService.java**

**Rôle** : Pont entre Spring Boot et le microservice Python

**Méthode principale** : `recognizePlateFromFile(MultipartFile imageFile, String direction)`

**Processus** :
1. Prépare une requête multipart/form-data
2. Ajoute l'image et la direction
3. Appelle `POST http://localhost:5000/api/recognize`
4. Parse la réponse JSON en `PlateRecognitionResponse`
5. **Fallback** : Si le service Python est indisponible, génère une plaque simulée `DEV-XXX`

**Configuration** :
- URL du service Python : `python.microservice.url` (défaut: `http://localhost:5000`)
- Timeout : `python.microservice.timeout` (défaut: 5000ms)

#### 2. **GateService.java**

**Rôle** : Orchestration de la logique métier des portails

**Méthode** : `processEntry(MultipartFile imageFile, String gateId)`

**Étapes détaillées** :
1. **Reconnaissance OCR** via PlateRecognitionService
2. **Validation** : Vérifier que la plaque a été reconnue
3. **Contrôle de duplication** : Vérifier si le véhicule n'est pas déjà dans le parking
   - Statuts vérifiés : ACTIVE, PAYMENT_PENDING
4. **Gestion de place** :
   - Chercher une réservation active pour cette plaque
   - Si réservation trouvée : utiliser la place réservée
   - Sinon : trouver la première place avec statut FREE
   - Si aucune place : refuser l'entrée (parking complet)
5. **Création de session** :
   ```java
   ParkingSession session = new ParkingSession();
   session.setLicensePlate(licensePlate);
   session.setEntryTime(LocalDateTime.now());
   session.setStatus(ParkingSessionStatus.ACTIVE);
   session.setEntryGateId(gateId);
   session.setParking(parkingSpot);
   ```
6. **Sauvegarde** en base de données
7. **Notification WebSocket** pour le dashboard
8. **Retour** : `GateResponse` avec autorisation

**Tarification** :
- Taux horaire : 500 FCFA/heure
- Calcul proportionnel à la minute

#### 3. **GateController.java**

**Endpoints** :

##### `POST /api/gate/entry`
- **Consumes** : `multipart/form-data`
- **Paramètres** :
  - `image` : MultipartFile (requis)
  - `gateId` : String (défaut: "GATE_ENTRY_1")
- **Réponses** :
  - `200 OK` : Entrée autorisée
  - `403 FORBIDDEN` : Entrée refusée
  - `400 BAD REQUEST` : Image invalide
  - `500 INTERNAL_SERVER_ERROR` : Erreur serveur

##### `POST /api/gate/exit`
- **Consumes** : `multipart/form-data`
- **Paramètres** :
  - `image` : MultipartFile (requis)
  - `gateId` : String (défaut: "GATE_EXIT_1")
- **Réponses** :
  - `200 OK` : Sortie autorisée (déjà payé)
  - `402 PAYMENT_REQUIRED` : Paiement requis
  - `403 FORBIDDEN` : Sortie refusée
  - `500 INTERNAL_SERVER_ERROR` : Erreur serveur

##### `GET /api/gate/health`
- Vérification de santé du contrôleur

##### `GET /api/gate/entry/active/{plate}`
- Rechercher une session active par plaque

---

## 🗄️ ENTITÉ ParkingSession

**Attributs** :
- `id` : UUID (généré automatiquement)
- `licensePlate` : String (numéro d'immatriculation)
- `parking` : Parking (relation ManyToOne - place attribuée)
- `userId` : UUID (optionnel)
- `amount` : BigDecimal (montant à payer)
- `entryTime` : LocalDateTime (heure d'entrée)
- `exitTime` : LocalDateTime (heure de sortie)
- `status` : ParkingSessionStatus (ACTIVE, PAYMENT_PENDING, PAID, EXITED)
- `payment` : Payment (relation OneToOne)
- `entryGateId` : String (ID du portail d'entrée)
- `exitGateId` : String (ID du portail de sortie)

**Statuts possibles** :
- `ACTIVE` : Véhicule dans le parking
- `PAYMENT_PENDING` : En attente de paiement
- `PAID` : Paiement effectué
- `EXITED` : Véhicule sorti

---

## 🧪 PROCÉDURE DE TEST COMPLÈTE

### 📋 Prérequis

1. ✅ **Backend Spring Boot** en cours d'exécution (port 8085)
2. ✅ **Microservice Python OCR** en cours d'exécution (port 5000)
3. ✅ **Base de données PostgreSQL** accessible
4. ✅ **Images de test** disponibles dans `images/parking/`
5. ✅ **Frontend React** (optionnel, pour visualisation)

### 🚀 Étape 1 : Démarrage du Microservice Python OCR

#### Option A : Démarrage manuel

```bash
# Se placer dans le dossier du microservice
cd "/home/gauss/Bureau/4GI projet/parkWise-connexion/Micro Service OCR"

# Activer l'environnement virtuel (si existant)
source ../venv_ocr/bin/activate

# Installer les dépendances (première fois)
pip install -r requirement.txt

# Démarrer le service
python main.py
```

**Vérification** :
- Le service doit afficher : `"Chargement du modèle EasyOCR..."`
- Puis : `"Modèle EasyOCR chargé avec succès"`
- Serveur démarré sur : `http://0.0.0.0:5000`

#### Option B : Test de santé

```bash
curl http://localhost:5000/health
```

**Réponse attendue** :
```json
{
  "status": "healthy",
  "service": "plate-recognition",
  "model_loaded": true
}
```

---

### 🚀 Étape 2 : Vérification du Backend Spring Boot

```bash
# Vérifier que le backend est actif
curl http://localhost:8085/api/gate/health
```

**Réponse attendue** :
```json
{
  "status": "UP",
  "service": "gate-controller",
  "timestamp": "2026-02-12T11:37:51.123"
}
```

---

### 🚀 Étape 3 : Test Manuel avec cURL

#### Test 1 : Entrée d'un véhicule

```bash
# Se placer à la racine du projet
cd "/home/gauss/Bureau/4GI projet/parkWise-connexion"

# Envoyer une image au portail d'entrée
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_ENTRY_1"
```

**Réponse attendue (succès)** :
```json
{
  "authorized": true,
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "licensePlate": "AB123CD",
  "confidence": 0.95,
  "message": "Entrée autorisée - Bienvenue !",
  "action": "OPEN_GATE",
  "processingTimeMs": 1234
}
```

**Réponse attendue (parking complet)** :
```json
{
  "authorized": false,
  "message": "Parking complet. Aucune place disponible.",
  "action": "DENY"
}
```

#### Test 2 : Sortie d'un véhicule (avec paiement requis)

```bash
# Attendre quelques secondes pour simuler le stationnement
sleep 5

# Envoyer une image au portail de sortie
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_EXIT_1"
```

**Réponse attendue (paiement requis)** :
```json
{
  "authorized": false,
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "licensePlate": "AB123CD",
  "amountDue": 500,
  "durationMinutes": 5,
  "message": "Paiement requis : 500 FCFA",
  "action": "WAIT_PAYMENT"
}
```

---

### 🚀 Étape 4 : Test avec le Script de Simulation

Le script `simulate_esp32.py` automatise le processus complet.

```bash
# Se placer à la racine du projet
cd "/home/gauss/Bureau/4GI projet/parkWise-connexion"

# Exécuter le script de simulation
python simulate_esp32.py
```

**Déroulement** :
1. Le script trouve automatiquement une image dans `images/parking/`
2. Simule une **entrée** :
   - Envoie l'image à `/api/gate/entry`
   - Affiche la réponse (autorisation, session ID)
3. Attend 2 secondes (simulation du stationnement)
4. Simule une **sortie** :
   - Envoie la même image à `/api/gate/exit`
   - Affiche le montant à payer

**Sortie attendue** :
```
--- 🚗 SIMULATION ENTRÉE ---
Envoi de l'image : ./images/parking/IMG-20260212-WA0010.jpg
⏱️ Temps de réponse : 1234.56 ms
Code statut : 200
✅ RÉPONSE SUCCÈS :
   - Autorisé : True
   - Session ID : 123e4567-e89b-12d3-a456-426614174000
   - Message : Entrée autorisée - Bienvenue !

--- 🚙 SIMULATION SORTIE ---
Envoi de l'image pour sortie : ./images/parking/IMG-20260212-WA0010.jpg
⏳ Attente de 2 secondes pour simuler le parking...
⏱️ Temps de réponse : 987.65 ms
💰 PAIEMENT REQUIS
   - Montant dû : 500 FCFA
   - Durée : 2 min
   - Message : Paiement requis : 500 FCFA
```

---

### 🚀 Étape 5 : Test Direct du Microservice Python OCR

Pour tester uniquement le microservice Python (sans passer par Spring Boot) :

```bash
# Test direct de reconnaissance
curl -X POST http://localhost:5000/api/recognize \
  -F "file=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "direction=ENTRY"
```

**Réponse attendue** :
```json
{
  "success": true,
  "license_plate": "AB123CD",
  "confidence": 0.95,
  "processing_time_ms": 234.56,
  "direction": "ENTRY",
  "message": "Reconnaissance réussie"
}
```

---

### 🚀 Étape 6 : Vérification en Base de Données

Après un test d'entrée réussi, vérifier que la session a été créée :

```sql
-- Se connecter à PostgreSQL
psql -U postgres -d parkwise

-- Vérifier les sessions actives
SELECT 
    id, 
    license_plate, 
    entry_time, 
    status, 
    entry_gate_id,
    parking_id
FROM parking_session
WHERE status = 'ACTIVE'
ORDER BY entry_time DESC
LIMIT 5;
```

**Résultat attendu** :
```
                  id                  | license_plate |      entry_time      | status | entry_gate_id | parking_id
--------------------------------------+---------------+----------------------+--------+---------------+------------
 123e4567-e89b-12d3-a456-426614174000 | AB123CD       | 2026-02-12 11:37:51  | ACTIVE | GATE_ENTRY_1  | 1
```

---

### 🚀 Étape 7 : Test avec le Frontend (Gate Monitor)

Si le frontend React est en cours d'exécution :

1. Ouvrir le navigateur : `http://localhost:3000`
2. Naviguer vers **Gate Monitor** ou **Dashboard**
3. Exécuter `simulate_esp32.py`
4. Observer les événements en temps réel via WebSocket :
   - Notification d'entrée
   - Mise à jour des statistiques
   - Affichage de la plaque reconnue

---

## 🔧 AMÉLIORATION PROPOSÉE : INTÉGRATION COMPLÈTE OCR → SESSION

### Problème actuel
Le microservice OCR fonctionne bien, mais il ne crée pas directement la session de parking. C'est le backend Spring Boot qui orchestre tout.

### Solution actuelle (RECOMMANDÉE)
✅ **Architecture en microservices séparés** :
- **Python OCR** : Responsable uniquement de la reconnaissance de plaques
- **Spring Boot** : Responsable de la logique métier (sessions, paiements, notifications)

**Avantages** :
- Séparation des responsabilités
- Scalabilité (le service OCR peut être déployé indépendamment)
- Réutilisabilité (le service OCR peut être utilisé par d'autres systèmes)
- Facilité de maintenance

### Alternative (NON RECOMMANDÉE)
❌ Faire en sorte que le microservice Python crée directement la session :
- Nécessiterait une connexion directe à la base de données depuis Python
- Duplication de la logique métier
- Couplage fort entre les services
- Complexité accrue

---

## 📊 SCÉNARIOS DE TEST COMPLETS

### Scénario 1 : Entrée Normale

**Contexte** : Un véhicule arrive au portail d'entrée, il y a des places disponibles.

**Étapes** :
1. ESP32-CAM capture une image
2. Envoie l'image à `/api/gate/entry`
3. OCR reconnaît la plaque : `AB123CD`
4. Vérification : pas de session active pour cette plaque
5. Attribution d'une place libre
6. Création de la session avec statut ACTIVE
7. Retour : autorisation d'ouverture

**Résultat attendu** : ✅ Barrière s'ouvre, session créée

---

### Scénario 2 : Entrée avec Réservation

**Contexte** : Un véhicule avec réservation arrive.

**Prérequis** :
- Créer une réservation pour la plaque `XY789ZT` via le frontend

**Étapes** :
1. Envoyer une image avec la plaque `XY789ZT`
2. OCR reconnaît la plaque
3. Système trouve la réservation active
4. Attribution de la place réservée
5. Création de la session

**Résultat attendu** : ✅ Place réservée attribuée

---

### Scénario 3 : Parking Complet

**Contexte** : Toutes les places sont occupées.

**Prérequis** :
- Marquer toutes les places comme OCCUPIED en base de données

**Étapes** :
1. Envoyer une image
2. OCR reconnaît la plaque
3. Recherche de place libre : aucune trouvée
4. Retour : refus d'entrée

**Résultat attendu** : ❌ Barrière reste fermée, message "Parking complet"

---

### Scénario 4 : Véhicule Déjà Présent

**Contexte** : Un véhicule essaie d'entrer alors qu'il est déjà dans le parking.

**Prérequis** :
- Une session ACTIVE existe pour la plaque `AB123CD`

**Étapes** :
1. Envoyer une image avec la plaque `AB123CD`
2. OCR reconnaît la plaque
3. Vérification : session active trouvée
4. Retour : refus d'entrée

**Résultat attendu** : ❌ Barrière reste fermée, message "Véhicule déjà enregistré"

---

### Scénario 5 : Sortie avec Paiement

**Contexte** : Un véhicule sort après 30 minutes de stationnement.

**Étapes** :
1. Envoyer une image au portail de sortie
2. OCR reconnaît la plaque
3. Recherche de la session active
4. Calcul du montant : 30 min = 250 FCFA (500 FCFA/h)
5. Statut passe à PAYMENT_PENDING
6. Retour : montant à payer

**Résultat attendu** : 💰 Code 402, montant affiché

**Suite** :
7. Utilisateur paie via le frontend
8. Statut passe à PAID
9. Véhicule repasse au portail de sortie
10. Système détecte le paiement
11. Statut passe à EXITED
12. Place libérée (status = FREE)

**Résultat final** : ✅ Barrière s'ouvre

---

### Scénario 6 : OCR Échoue

**Contexte** : Image floue ou plaque non lisible.

**Étapes** :
1. Envoyer une image de mauvaise qualité
2. OCR ne parvient pas à reconnaître la plaque
3. Retour : erreur de reconnaissance

**Résultat attendu** : ❌ Message "Plaque non reconnue. Veuillez réessayer."

---

### Scénario 7 : Microservice Python Indisponible

**Contexte** : Le service OCR est arrêté.

**Étapes** :
1. Arrêter le microservice Python
2. Envoyer une image
3. PlateRecognitionService détecte l'erreur
4. **Fallback** : génère une plaque simulée `DEV-XXX`
5. Session créée avec cette plaque

**Résultat attendu** : ⚠️ Mode dégradé activé, plaque simulée utilisée

---

## 🐛 DÉPANNAGE

### Problème 1 : "Connection refused" au microservice Python

**Symptômes** :
```
❌ Python service HTTP error: Connection refused
```

**Solutions** :
1. Vérifier que le service Python est démarré :
   ```bash
   curl http://localhost:5000/health
   ```
2. Vérifier les logs du service Python
3. Vérifier le port dans `application.properties` :
   ```properties
   python.microservice.url=http://localhost:5000
   ```

---

### Problème 2 : "Model not loaded" dans le service Python

**Symptômes** :
```
model_loaded: false
```

**Solutions** :
1. Vérifier que les modèles EasyOCR sont téléchargés dans `./models/`
2. Vérifier les permissions du dossier
3. Relancer le service avec `download_enabled=True`

---

### Problème 3 : Plaque non reconnue sur des images valides

**Symptômes** :
```json
{
  "success": false,
  "message": "Aucune plaque détectée"
}
```

**Solutions** :
1. Vérifier la qualité de l'image (résolution, netteté)
2. Ajuster les paramètres OCR dans `main.py` :
   - `text_threshold` : baisser à 0.5
   - `contrast_ths` : ajuster selon l'éclairage
3. Tester avec une image de référence connue

---

### Problème 4 : Session non créée malgré OCR réussi

**Symptômes** :
- OCR retourne une plaque
- Mais aucune session en base de données

**Solutions** :
1. Vérifier les logs Spring Boot pour les exceptions
2. Vérifier la connexion à la base de données
3. Vérifier qu'il y a des places disponibles
4. Vérifier les contraintes de la table `parking_session`

---

## 📈 MÉTRIQUES DE PERFORMANCE

### Temps de Traitement Typiques

- **OCR Python seul** : 200-500 ms
- **Requête complète (Entry)** : 500-1500 ms
  - OCR : 200-500 ms
  - Logique métier : 100-300 ms
  - Base de données : 50-200 ms
  - Notification WebSocket : 50-100 ms

### Optimisations Possibles

1. **Cache des modèles OCR** : ✅ Déjà implémenté (chargement au démarrage)
2. **GPU pour OCR** : Activer `gpu=True` si disponible (gain : 50-70%)
3. **Compression d'images** : Redimensionner avant envoi (gain : 20-30%)
4. **Pool de connexions** : Optimiser RestTemplate (gain : 10-15%)

---

## 🎯 CHECKLIST DE TEST FINALE

Avant de considérer le système comme fonctionnel, vérifier :

- [ ] Microservice Python démarre sans erreur
- [ ] Endpoint `/health` du Python retourne `model_loaded: true`
- [ ] Backend Spring Boot démarre sans erreur
- [ ] Endpoint `/api/gate/health` retourne `status: UP`
- [ ] Base de données accessible et tables créées
- [ ] Test d'entrée avec image réelle : session créée
- [ ] Test de sortie : montant calculé correctement
- [ ] Test de paiement : statut passe à PAID puis EXITED
- [ ] Place libérée après sortie (status = FREE)
- [ ] Notifications WebSocket reçues sur le frontend
- [ ] Logs clairs et informatifs dans les deux services
- [ ] Gestion d'erreur : image invalide rejetée
- [ ] Gestion d'erreur : parking complet géré
- [ ] Gestion d'erreur : véhicule déjà présent détecté
- [ ] Fallback activé si Python indisponible

---

## 📚 RESSOURCES SUPPLÉMENTAIRES

### Documentation EasyOCR
- GitHub : https://github.com/JaidedAI/EasyOCR
- Langues supportées : 80+
- Modèles pré-entraînés disponibles

### FastAPI
- Documentation : https://fastapi.tiangolo.com/
- Swagger UI automatique : http://localhost:5000/docs

### Spring Boot RestTemplate
- Guide : https://spring.io/guides/gs/consuming-rest/

---

## 🎓 CONCLUSION

Votre système est **bien architecturé** avec une séparation claire des responsabilités :

✅ **Python OCR** : Spécialisé dans la reconnaissance de plaques
✅ **Spring Boot** : Orchestration de la logique métier
✅ **PostgreSQL** : Persistance des données
✅ **WebSocket** : Notifications temps réel

Le flux **ESP32 → Backend → OCR → Backend → Database** est **optimal** pour un système de parking intelligent.

**Prochaines étapes recommandées** :
1. Tester avec des images réelles de votre parking
2. Ajuster les paramètres OCR selon les résultats
3. Implémenter un système de logging centralisé
4. Ajouter des métriques de performance (Prometheus/Grafana)
5. Mettre en place des tests automatisés (JUnit + pytest)

---

**Auteur** : Antigravity AI Assistant  
**Date** : 2026-02-12  
**Version** : 1.0
