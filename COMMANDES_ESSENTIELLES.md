# 🎯 COMMANDES ESSENTIELLES - SYSTÈME DE PARKING INTELLIGENT

## 🚀 DÉMARRAGE RAPIDE (3 COMMANDES)

### 1️⃣ Démarrer le Microservice Python OCR

```bash
cd "/home/gauss/Bureau/4GI projet/parkWise-connexion"
./start_ocr_service.sh
```

**Attendez de voir** : `"Modèle EasyOCR chargé avec succès"`

---

### 2️⃣ Vérifier que tout fonctionne

```bash
# Dans un NOUVEAU terminal
cd "/home/gauss/Bureau/4GI projet/parkWise-connexion"
python test_complete_flow.py --auto
```

**Résultat attendu** : `🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS ! 🎉`

---

### 3️⃣ Tester manuellement (optionnel)

```bash
# Test d'entrée
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_ENTRY_1"
```

---

## 🔍 VÉRIFICATIONS RAPIDES

### ✅ Vérifier le service Python OCR

```bash
curl http://localhost:5000/health
```

**Attendu** : `{"status":"healthy","service":"plate-recognition","model_loaded":true}`

---

### ✅ Vérifier le backend Spring Boot

```bash
curl http://localhost:8085/api/gate/health
```

**Attendu** : `{"status":"UP","service":"gate-controller",...}`

---

### ✅ Vérifier les sessions en base de données

```bash
psql -U postgres -d parkwise -c "SELECT id, license_plate, entry_time, status FROM parking_session ORDER BY entry_time DESC LIMIT 5;"
```

---

## 🧪 TESTS DISPONIBLES

### Test Automatique Complet

```bash
python test_complete_flow.py --auto
```

Tests effectués :
- ✅ Santé Python OCR
- ✅ Santé Backend Spring Boot
- ✅ Reconnaissance OCR directe
- ✅ Entrée de véhicule
- ✅ Recherche de session
- ✅ Sortie de véhicule

---

### Test Interactif (Menu)

```bash
python test_complete_flow.py
```

Permet de :
- Choisir les tests à exécuter
- Sélectionner les images
- Tester des scénarios spécifiques

---

### Test Simple (Entrée + Sortie)

```bash
python simulate_esp32.py
```

---

## 📊 COMMANDES UTILES

### Voir les logs du service Python OCR

```bash
tail -f "Micro Service OCR/ocr_service.log"
```

---

### Rechercher une session par plaque

```bash
curl http://localhost:8085/api/gate/entry/active/AB123CD
```

---

### Libérer toutes les places de parking

```sql
psql -U postgres -d parkwise -c "UPDATE parking SET status = 'FREE';"
```

---

### Terminer toutes les sessions actives

```sql
psql -U postgres -d parkwise -c "UPDATE parking_session SET status = 'EXITED', exit_time = NOW() WHERE status IN ('ACTIVE', 'PAYMENT_PENDING');"
```

---

## 🐛 DÉPANNAGE EXPRESS

### Problème : "Connection refused" au service Python

**Solution** :
```bash
./start_ocr_service.sh
```

---

### Problème : "Parking complet"

**Solution** :
```sql
psql -U postgres -d parkwise -c "UPDATE parking SET status = 'FREE';"
```

---

### Problème : "Véhicule déjà enregistré"

**Solution** :
```sql
psql -U postgres -d parkwise -c "UPDATE parking_session SET status = 'EXITED' WHERE status = 'ACTIVE';"
```

---

### Problème : "Aucune plaque détectée"

**Solutions** :
1. Vérifier la qualité de l'image
2. Tester avec une autre image
3. Vérifier les logs : `tail -f "Micro Service OCR/ocr_service.log"`

---

## 📁 FICHIERS IMPORTANTS

| Fichier | Description |
|---------|-------------|
| `RESUME_EXECUTIF.md` | 📋 Vue d'ensemble complète |
| `GUIDE_DEMARRAGE_RAPIDE.md` | 🚀 Guide de démarrage |
| `document/ANALYSE_OCR_ET_PROCEDURE_TEST.md` | 📖 Analyse technique |
| `test_complete_flow.py` | 🧪 Tests automatiques |
| `start_ocr_service.sh` | 🐍 Démarrage OCR |
| `simulate_esp32.py` | 📸 Simulation ESP32 |

---

## 🎯 FLUX DE TRAVAIL TYPIQUE

```bash
# 1. Démarrer le service OCR
./start_ocr_service.sh

# 2. Dans un nouveau terminal, tester
python test_complete_flow.py --auto

# 3. Si tout est OK, tester avec vos images
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@/chemin/vers/votre/image.jpg" \
  -F "gateId=GATE_ENTRY_1"

# 4. Vérifier en base de données
psql -U postgres -d parkwise -c \
  "SELECT * FROM parking_session ORDER BY entry_time DESC LIMIT 1;"
```

---

## 🌐 URLS UTILES

| Service | URL |
|---------|-----|
| Frontend React | http://localhost:3000 |
| Backend Spring Boot | http://localhost:8085 |
| Swagger UI | http://localhost:8085/swagger-ui.html |
| Python OCR | http://localhost:5000 |
| FastAPI Docs | http://localhost:5000/docs |

---

## ✅ CHECKLIST AVANT PRODUCTION

- [ ] Tous les tests automatiques passent
- [ ] Testé avec des images réelles
- [ ] Paramètres OCR optimisés
- [ ] Logs configurés
- [ ] Monitoring en place
- [ ] Backup base de données configuré
- [ ] Documentation à jour

---

## 🎓 AIDE RAPIDE

**Question** : Comment démarrer le système ?
**Réponse** : `./start_ocr_service.sh` puis `python test_complete_flow.py --auto`

**Question** : Comment tester une image ?
**Réponse** : `curl -X POST http://localhost:8085/api/gate/entry -F "image=@chemin/image.jpg" -F "gateId=GATE_ENTRY_1"`

**Question** : Comment voir les sessions ?
**Réponse** : `psql -U postgres -d parkwise -c "SELECT * FROM parking_session ORDER BY entry_time DESC LIMIT 10;"`

**Question** : Le service OCR ne démarre pas ?
**Réponse** : Vérifier les logs, installer les dépendances : `pip install -r "Micro Service OCR/requirement.txt"`

---

**💡 ASTUCE** : Gardez ce fichier ouvert dans un terminal pour référence rapide !

---

**Auteur** : Antigravity AI Assistant  
**Date** : 2026-02-12  
**Version** : 1.0
