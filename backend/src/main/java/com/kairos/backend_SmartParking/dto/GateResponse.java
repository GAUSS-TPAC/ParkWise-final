package com.kairos.backend_SmartParking.dto;

import lombok.Data;

@Data
public class GateResponse {
    private String action;           // OPEN, CLOSE, WAIT, RETRY, DENY
    private String message;          // Message lisible
    private String sessionId;        // UUID de la session créée (entrée)
    private String licensePlate;     // Plaque reconnue
    private Integer amount;       // Montant à payer (sortie)
    private String paymentStatus;    // PENDING, REQUIRED, PAID (sortie)
}