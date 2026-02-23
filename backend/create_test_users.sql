-- Script SQL pour créer des utilisateurs de test avec différents rôles
-- ParkWise - Système de Gestion des Rôles

-- ============================================
-- UTILISATEURS ADMIN
-- ============================================

-- Admin Principal
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'admin',
    'Administrateur Principal',
    'admin@parkwise.com',
    '+33612345678',
    'admin123',
    'ADMIN',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Admin Secondaire
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'admin2',
    'Administrateur Secondaire',
    'admin2@parkwise.com',
    '+33612345679',
    'admin123',
    'ADMIN',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- ============================================
-- UTILISATEURS CLIENT
-- ============================================

-- Client 1
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'client1',
    'Jean Dupont',
    'jean.dupont@example.com',
    '+33623456789',
    'client123',
    'USER',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Client 2
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'client2',
    'Marie Martin',
    'marie.martin@example.com',
    '+33634567890',
    'client123',
    'USER',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Client 3
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'client3',
    'Pierre Bernard',
    'pierre.bernard@example.com',
    '+33645678901',
    'client123',
    'CLIENT',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Client 4
INSERT INTO users (id, username, full_name, email, phone, password, role, status, registered)
VALUES (
    gen_random_uuid(),
    'client4',
    'Sophie Dubois',
    'sophie.dubois@example.com',
    '+33656789012',
    'client123',
    'CLIENT',
    'active',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- ============================================
-- VÉRIFICATION
-- ============================================

-- Afficher tous les utilisateurs créés
SELECT 
    username,
    full_name,
    email,
    role,
    status,
    registered
FROM users
ORDER BY role DESC, username;

-- Compter les utilisateurs par rôle
SELECT 
    role,
    COUNT(*) as nombre_utilisateurs
FROM users
GROUP BY role
ORDER BY role;

-- ============================================
-- NOTES D'UTILISATION
-- ============================================

/*
COMPTES DE TEST CRÉÉS :

ADMINISTRATEURS :
- Email: admin@parkwise.com
  Password: admin123
  Nom: Administrateur Principal

- Email: admin2@parkwise.com
  Password: admin123
  Nom: Administrateur Secondaire

CLIENTS :
- Email: jean.dupont@example.com
  Password: client123
  Nom: Jean Dupont

- Email: marie.martin@example.com
  Password: client123
  Nom: Marie Martin

- Email: pierre.bernard@example.com
  Password: client123
  Nom: Pierre Bernard

- Email: sophie.dubois@example.com
  Password: client123
  Nom: Sophie Dubois

INSTRUCTIONS :
1. Exécuter ce script dans votre base de données PostgreSQL
2. Se connecter avec l'un des comptes ci-dessus
3. Tester les différentes interfaces selon le rôle

SÉCURITÉ :
⚠️ Ces mots de passe sont pour les tests uniquement !
⚠️ En production, utilisez des mots de passe forts et hashés !
*/
