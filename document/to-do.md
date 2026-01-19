# table a ajouter

-- 1. Table pour les sessions de parking en cours
CREATE TABLE parking_session (
id VARCHAR(36) PRIMARY KEY,
license_plate VARCHAR(20) NOT NULL,
entry_time TIMESTAMP NOT NULL,
exit_time TIMESTAMP,
user_id BIGINT,  -- lien avec votre table users
vehicle_id BIGINT, -- lien avec votre table vehicles
status ENUM('ACTIVE', 'PAYMENT_PENDING', 'PAID', 'EXITED') DEFAULT 'ACTIVE',
amount DECIMAL(10,2),
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table pour les paiements (simulés)
CREATE TABLE payment (
id VARCHAR(36) PRIMARY KEY,
session_id VARCHAR(36) NOT NULL,
amount DECIMAL(10,2) NOT NULL,
payment_method VARCHAR(20) DEFAULT 'SIMULATED',
status ENUM('PENDING', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
payment_time TIMESTAMP,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

