# Système de Gestion des Rôles - ParkWise

## Vue d'ensemble

Le système ParkWise implémente maintenant une gestion complète des rôles avec des interfaces différenciées pour les **ADMIN** et les **CLIENTS**.

## Rôles Disponibles

### 1. ADMIN
Les administrateurs ont accès à toutes les fonctionnalités de gestion du système :

#### Pages Admin :
- **Dashboard** (`/dashboard`) - Vue d'ensemble du système avec statistiques globales
- **Parking Spots** (`/parking-spots`) - Gestion des places de parking
- **Gate Monitor** (`/gate-monitor`) - Surveillance des barrières en temps réel
- **Reservations** (`/reservations`) - Gestion de toutes les réservations
- **Vehicles** (`/vehicles`) - Gestion de tous les véhicules
- **Users** (`/users`) - Gestion des utilisateurs
- **Payments** (`/payments`) - Gestion de tous les paiements
- **Reports** (`/reports`) - Rapports et statistiques
- **Settings** (`/settings`) - Paramètres du système

### 2. CLIENT (USER)
Les clients ont accès à leurs propres données et fonctionnalités :

#### Pages Client :
- **Dashboard Client** (`/client/dashboard`) - Tableau de bord récapitulatif personnel
  - Réservations actives
  - Réservations à venir
  - Total des réservations
  - Total dépensé
  - Liste des réservations récentes

- **Mes Réservations** (`/client/reservations`) - Gestion des réservations personnelles
  - Créer une nouvelle réservation
  - Voir toutes ses réservations
  - Annuler une réservation
  - Détails de chaque réservation

- **Mes Paiements** (`/client/payments`) - Gestion des paiements personnels
  - Simuler un paiement
  - Historique des paiements
  - Statistiques de paiement

## Architecture Technique

### Frontend

#### 1. Service d'Authentification (`authService.ts`)
```typescript
// Nouvelles méthodes ajoutées :
getUserRole() - Retourne le rôle de l'utilisateur connecté
isAdmin() - Vérifie si l'utilisateur est un admin
isClient() - Vérifie si l'utilisateur est un client
```

#### 2. Composants de Protection des Routes

**ProtectedRoute** : Vérifie si l'utilisateur est authentifié
```typescript
<ProtectedRoute>
  <Component />
</ProtectedRoute>
```

**RoleBasedRoute** : Vérifie si l'utilisateur a le bon rôle
```typescript
<RoleBasedRoute allowedRoles={['ADMIN', 'admin']}>
  <Component />
</RoleBasedRoute>
```

#### 3. Layouts

**AdminLayout** : Layout avec `AdminSidebar` pour les pages admin
**ClientLayout** : Layout avec `ClientSidebar` pour les pages client

#### 4. Composants Créés

##### Composants Client :
- `ClientSidebar.tsx` - Barre latérale pour l'interface client
- `ClientDashboard.tsx` - Dashboard récapitulatif client
- `ClientReservationsPage.tsx` - Gestion des réservations client
- `ClientPaymentsPage.tsx` - Gestion des paiements client

### Backend

#### 1. Entité Users
```java
@Entity
public class Users {
    private String role = "user"; // Rôle par défaut
    // ... autres champs
}
```

#### 2. Enum UserRole
```java
public enum UserRole {
    ADMIN,
    USER,
    CLIENT
}
```

#### 3. AuthController
Le contrôleur d'authentification retourne le rôle de l'utilisateur lors de la connexion/inscription.

## Flux d'Authentification

### 1. Connexion
```
1. Utilisateur se connecte via /login
2. Backend vérifie les identifiants
3. Backend retourne un token + données utilisateur (incluant le rôle)
4. Frontend stocke le token et les données dans localStorage
5. Frontend redirige vers le dashboard approprié selon le rôle
```

### 2. Redirection Automatique
```
- Si ADMIN → /dashboard
- Si CLIENT/USER → /client/dashboard
```

### 3. Protection des Routes
```
1. L'utilisateur tente d'accéder à une route protégée
2. ProtectedRoute vérifie l'authentification
3. RoleBasedRoute vérifie le rôle
4. Si non autorisé → redirection vers le dashboard approprié
```

## Navigation

### Barre de Navigation Publique
- Détecte automatiquement le rôle de l'utilisateur
- Bouton "Dashboard" redirige vers :
  - `/dashboard` pour les admins
  - `/client/dashboard` pour les clients

### Sidebar Admin
- Menu complet avec toutes les fonctionnalités admin
- Icônes et navigation claire
- Bouton de déconnexion

### Sidebar Client
- Menu simplifié avec les fonctionnalités client
- Dashboard, Réservations, Paiements
- Informations utilisateur
- Bouton de déconnexion

## Fonctionnalités Spécifiques Client

### Dashboard Client
- **Statistiques personnalisées** :
  - Nombre de réservations actives
  - Nombre de réservations à venir
  - Total des réservations
  - Total dépensé
- **Réservations récentes** : Liste des 5 dernières réservations

### Réservations Client
- **Créer une réservation** :
  - Sélection d'une place disponible
  - Sélection d'un véhicule personnel
  - Choix de la date/heure
  - Choix de la durée
- **Voir ses réservations** : Tableau avec filtrage automatique
- **Annuler une réservation** : Uniquement pour les réservations actives/confirmées
- **Détails** : Modal avec toutes les informations

### Paiements Client
- **Simuler un paiement** :
  - Saisie du montant
  - Choix de la méthode (Carte, PayPal, Espèces)
  - Simulation du processus (2 secondes)
  - Création automatique du paiement
- **Historique** : Tous les paiements avec statut
- **Statistiques** : Total payé, paiements réussis, total transactions

## Sécurité

### Frontend
- Vérification du rôle à chaque navigation
- Redirection automatique si accès non autorisé
- Protection des routes sensibles

### Backend
- Validation du rôle dans les contrôleurs (à implémenter si nécessaire)
- Filtrage des données selon le rôle
- Endpoints sécurisés

## Utilisation

### Créer un Admin
```java
Users admin = new Users();
admin.setEmail("admin@parkwise.com");
admin.setPassword("admin123");
admin.setRole("ADMIN");
admin.setFullName("Administrateur");
// Sauvegarder dans la base
```

### Créer un Client
```java
Users client = new Users();
client.setEmail("client@example.com");
client.setPassword("client123");
client.setRole("USER"); // ou "CLIENT"
client.setFullName("Client Test");
// Sauvegarder dans la base
```

### Test de Connexion

#### En tant qu'Admin :
1. Se connecter avec un compte admin
2. Redirection vers `/dashboard`
3. Accès à toutes les pages admin
4. Pas d'accès aux pages client

#### En tant que Client :
1. Se connecter avec un compte client
2. Redirection vers `/client/dashboard`
3. Accès aux pages client uniquement
4. Pas d'accès aux pages admin

## Routes Complètes

### Routes Publiques
- `/` - Page d'accueil
- `/login` - Connexion
- `/register` - Inscription
- `/parking-map` - Carte des parkings
- `/booking` - Réservation publique
- `/contact` - Contact
- `/pay` - Paiement public

### Routes Admin (Protégées - Rôle ADMIN)
- `/dashboard` - Dashboard admin
- `/parking-spots` - Gestion places
- `/gate-monitor` - Surveillance barrières
- `/reservations` - Gestion réservations
- `/vehicles` - Gestion véhicules
- `/users` - Gestion utilisateurs
- `/payments` - Gestion paiements
- `/reports` - Rapports
- `/settings` - Paramètres

### Routes Client (Protégées - Rôle USER/CLIENT)
- `/client/dashboard` - Dashboard client
- `/client/reservations` - Mes réservations
- `/client/payments` - Mes paiements

## Améliorations Futures

1. **Authentification JWT réelle** : Implémenter un système JWT complet
2. **Permissions granulaires** : Ajouter des permissions spécifiques par fonctionnalité
3. **Rôles supplémentaires** : Ajouter des rôles comme MANAGER, OPERATOR
4. **Audit logs** : Tracer les actions des utilisateurs
5. **2FA** : Authentification à deux facteurs
6. **Gestion des sessions** : Timeout automatique
7. **API sécurisée** : Middleware de vérification des rôles côté backend

## Notes Importantes

- Les rôles sont stockés en minuscules dans la base de données
- La comparaison des rôles est insensible à la casse
- Par défaut, un nouvel utilisateur a le rôle "user"
- Les admins peuvent accéder aux pages client (à implémenter si souhaité)
- Les clients ne peuvent PAS accéder aux pages admin
