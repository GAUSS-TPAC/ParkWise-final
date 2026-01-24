package com.kairos.backend_SmartParking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GateResponse {
    private String action;           // OPEN, CLOSE, WAIT, RETRY, DENY
    private String message;          // Message lisible
    private UUID sessionId;        // UUID de la session créée (entrée)
    private String licensePlate;     // Plaque reconnue
    private BigDecimal amount;       // Montant à payer (sortie)
    private String paymentStatus;    // PENDING, REQUIRED, PAID (sortie)
}