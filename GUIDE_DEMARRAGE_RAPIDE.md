# 🚀 GUIDE DE DÉMARRAGE RAPIDE - SYSTÈME DE PARKING INTELLIGENT

## 📋 Vue d'ensemble

Ce guide vous permet de démarrer et tester rapidement le système de parking intelligent avec reconnaissance automatique de plaques d'immatriculation.

---

## 🎯 Prérequis

Avant de commencer, assurez-vous que vous avez :

- ✅ **Python 3.8+** installé
- ✅ **Java 17+** installé
- ✅ **PostgreSQL** en cours d'exécution
- ✅ **Node.js 18+** (pour le frontend)
- ✅ **Images de test** dans `images/parking/`

---

## 🚀 Démarrage en 3 Étapes

### Étape 1 : Démarrer le Microservice Python OCR

```bash
# Méthode 1 : Utiliser le script automatique (RECOMMANDÉ)
./start_ocr_service.sh

# Méthode 2 : Démarrage manuel
cd "Micro Service OCR"
source ../venv_ocr/bin/activate
pip install -r requirement.txt
python main.py
```

**Vérification** :
- Le service affiche : `"Modèle EasyOCR chargé avec succès"`
- Accessible sur : http://localhost:5000
- Test : `curl http://localhost:5000/health`

---

### Étape 2 : Démarrer le Backend Spring Boot

```bash
# Le backend est probablement déjà démarré
# Si ce n'est pas le cas :
cd backend
./mvnw spring-boot:run
```

**Vérification** :
- Serveur démarré sur : http://localhost:8085
- Test : `curl http://localhost:8085/api/gate/health`

---

### Étape 3 : Démarrer le Frontend React (Optionnel)

```bash
# Le frontend est probablement déjà démarré
# Si ce n'est pas le cas :
cd frontend
npm run dev
```

**Vérification** :
- Application accessible sur : http://localhost:3000

---

## 🧪 Tests Rapides

### Option 1 : Suite de Tests Automatique (RECOMMANDÉ)

```bash
# Exécuter tous les tests automatiquement
python test_complete_flow.py --auto
```

Cette commande va :
1. ✅ Vérifier la santé du microservice Python OCR
2. ✅ Vérifier la santé du backend Spring Boot
3. ✅ Tester la reconnaissance OCR directe
4. ✅ Simuler une entrée de véhicule
5. ✅ Rechercher la session créée
6. ✅ Simuler une sortie de véhicule
7. 📊 Afficher un résumé des résultats

---

### Option 2 : Tests Interactifs

```bash
# Lancer le menu interactif
python test_complete_flow.py
```

Vous aurez accès à un menu pour :
- Tester chaque composant individuellement
- Choisir les images à tester
- Rechercher des sessions spécifiques

---

### Option 3 : Script de Simulation Simple

```bash
# Utiliser le script original
python simulate_esp32.py
```

---

### Option 4 : Tests Manuels avec cURL

#### Test du microservice OCR seul

```bash
curl -X POST http://localhost:5000/api/recognize \
  -F "file=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "direction=ENTRY"
```

#### Test d'entrée complète

```bash
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_ENTRY_1"
```

#### Test de sortie

```bash
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_EXIT_1"
```

---

## 📊 Résultats Attendus

### ✅ Test d'Entrée Réussi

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

### 💰 Test de Sortie avec Paiement

```json
{
  "authorized": false,
  "sessionId": "123e4567-e89b-12d3-a456-426614174000",
  "licensePlate": "AB123CD",
  "amountDue": 500,
  "durationMinutes": 30,
  "message": "Paiement requis : 500 FCFA",
  "action": "WAIT_PAYMENT"
}
```

---

## 🔍 Vérification en Base de Données

```bash
# Se connecter à PostgreSQL
psql -U postgres -d parkwise

# Voir les sessions actives
SELECT id, license_plate, entry_time, status, parking_id 
FROM parking_session 
WHERE status = 'ACTIVE' 
ORDER BY entry_time DESC 
LIMIT 5;

# Voir toutes les sessions récentes
SELECT id, license_plate, entry_time, exit_time, status, amount 
FROM parking_session 
ORDER BY entry_time DESC 
LIMIT 10;
```

---

## 🎨 Visualisation en Temps Réel

Si le frontend est actif :

1. Ouvrir http://localhost:3000
2. Naviguer vers **Gate Monitor** ou **Dashboard**
3. Exécuter un test (simulate_esp32.py ou test_complete_flow.py)
4. Observer les événements en temps réel :
   - 🚗 Notification d'entrée
   - 📊 Mise à jour des statistiques
   - 🚙 Notification de sortie

---

## 🐛 Dépannage Rapide

### Problème : "Connection refused" au service Python

**Solution** :
```bash
# Vérifier si le service est démarré
curl http://localhost:5000/health

# Si non, démarrer le service
./start_ocr_service.sh
```

---

### Problème : "Aucune plaque détectée"

**Solutions** :
1. Vérifier la qualité de l'image (netteté, éclairage)
2. Tester avec une autre image
3. Vérifier les logs du service Python : `tail -f "Micro Service OCR/ocr_service.log"`

---

### Problème : "Parking complet"

**Solution** :
```sql
-- Libérer toutes les places
UPDATE parking SET status = 'FREE';

-- Ou libérer une place spécifique
UPDATE parking SET status = 'FREE' WHERE code = 'A1';
```

---

### Problème : "Véhicule déjà enregistré"

**Solution** :
```sql
-- Voir les sessions actives
SELECT * FROM parking_session WHERE status IN ('ACTIVE', 'PAYMENT_PENDING');

-- Terminer une session manuellement
UPDATE parking_session 
SET status = 'EXITED', exit_time = NOW() 
WHERE license_plate = 'AB123CD' AND status = 'ACTIVE';
```

---

## 📈 Métriques de Performance

Temps de traitement typiques :

| Étape | Temps moyen |
|-------|-------------|
| OCR Python seul | 200-500 ms |
| Requête complète (Entry) | 500-1500 ms |
| Requête complète (Exit) | 300-1000 ms |

---

## 🎯 Scénarios de Test Recommandés

### Scénario 1 : Flux Complet Normal

```bash
# 1. Entrée
curl -X POST http://localhost:8085/api/gate/entry \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_ENTRY_1"

# 2. Attendre 30 secondes
sleep 30

# 3. Sortie
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_EXIT_1"

# 4. Payer via le frontend ou l'API

# 5. Sortie finale
curl -X POST http://localhost:8085/api/gate/exit \
  -F "image=@images/parking/IMG-20260212-WA0010.jpg" \
  -F "gateId=GATE_EXIT_1"
```

---

### Scénario 2 : Test de Charge

```bash
# Tester avec plusieurs images différentes
for img in images/parking/*.jpg; do
    echo "Test avec $img"
    curl -X POST http://localhost:8085/api/gate/entry \
      -F "image=@$img" \
      -F "gateId=GATE_ENTRY_1"
    sleep 2
done
```

---

### Scénario 3 : Test de Réservation

1. Créer une réservation via le frontend pour une plaque spécifique
2. Tester l'entrée avec cette plaque
3. Vérifier que la place réservée est attribuée

---

## 📚 Documentation Complète

Pour plus de détails, consultez :

- 📄 **ANALYSE_OCR_ET_PROCEDURE_TEST.md** : Analyse complète du système
- 🐍 **Micro Service OCR/main.py** : Code du microservice Python
- ☕ **backend/src/.../services/GateService.java** : Logique métier
- 📊 **Swagger UI** : http://localhost:8085/swagger-ui.html

---

## ✅ Checklist de Validation

Avant de considérer le système comme opérationnel :

- [ ] Microservice Python démarre sans erreur
- [ ] Backend Spring Boot démarre sans erreur
- [ ] Test d'entrée réussi avec image réelle
- [ ] Session créée en base de données
- [ ] Test de sortie : montant calculé
- [ ] Place libérée après sortie complète
- [ ] Notifications WebSocket reçues (si frontend actif)
- [ ] Tous les tests automatiques passent (test_complete_flow.py --auto)

---

## 🎓 Prochaines Étapes

Une fois le système validé :

1. 📸 Tester avec vos propres images de plaques
2. ⚙️ Ajuster les paramètres OCR si nécessaire
3. 🎨 Personnaliser le frontend
4. 🔒 Ajouter l'authentification/autorisation
5. 📊 Mettre en place le monitoring (Prometheus/Grafana)
6. 🚀 Déployer en production

---

## 💡 Astuces

- **Mode développement** : Si le service Python est indisponible, le backend utilise un mode fallback avec des plaques simulées
- **Logs détaillés** : Consultez les logs pour déboguer :
  - Python : `Micro Service OCR/ocr_service.log`
  - Spring Boot : Console ou `backend/logs/`
- **Performance** : Activez le GPU dans `main.py` si disponible (`gpu=True`)

---

## 📞 Support

En cas de problème :

1. Vérifier les logs des services
2. Consulter la documentation complète
3. Tester les endpoints de santé
4. Vérifier la base de données

---

**Auteur** : Antigravity AI Assistant  
**Date** : 2026-02-12  
**Version** : 1.0

---

## 🎉 Bon Test !

Votre système de parking intelligent est prêt à être testé. Bonne chance ! 🚗🚙
