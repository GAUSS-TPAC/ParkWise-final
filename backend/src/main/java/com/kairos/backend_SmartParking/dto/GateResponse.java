package com.kairos.backend_SmartParking.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Réponse du portail pour ESP32-CAM")
public class GateResponse {

    @Schema(description = "Autorisation d'ouverture", example = "true")
    private boolean authorized;

    @Schema(description = "Action à effectuer",
            example = "OPEN_GATE",
            allowableValues = {"OPEN_GATE", "WAIT_PAYMENT", "DENIED"})
    private String action;

    @Schema(description = "Message d'information", example = "Bienvenue ! Barrière ouverte.")
    private String message;

    @Schema(description = "Plaque d'immatriculation reconnue", example = "AB-123-CD")
    private String licensePlate;

    @Schema(description = "Confiance de la reconnaissance OCR (0-1)", example = "0.95")
    private Float confidence;

    @Schema(description = "ID de la session parking", example = "123e4567-e89b-12d3-a456-426614174000")
    private UUID sessionId;

    @Schema(description = "Montant à payer en FCFA", example = "2500")
    private BigDecimal amountDue;

    @Schema(description = "Durée du stationnement en minutes", example = "125")
    private Long durationMinutes;

    @Schema(description = "Statut du paiement",
            example = "PENDING",
            allowableValues = {"PENDING", "PAID", "NOT_REQUIRED"})
    private String paymentStatus;

    @Schema(description = "Temps de traitement en ms", example = "450")
    private Long processingTimeMs;

    @Schema(description = "Horodatage de la réponse")
    private String timestamp;

    // ============= MÉTHODES FACTORY =============

    /**
     * Réponse pour entrée réussie
     */
    public static GateResponse entrySuccess(String licensePlate, Float confidence, UUID sessionId) {
        return GateResponse.builder()
                .authorized(true)
                .action("OPEN_GATE")
                .message("Bienvenue ! Barrière ouverte.")
                .licensePlate(licensePlate)
                .confidence(confidence)
                .sessionId(sessionId)
                .paymentStatus("NOT_REQUIRED")
                .timestamp(LocalDateTime.now().toString())
                .build();
    }

    /**
     * Réponse pour sortie avec paiement requis
     */
    public static GateResponse exitPaymentRequired(String licensePlate, UUID sessionId,
                                                   BigDecimal amount, Long durationMinutes) {
        return GateResponse.builder()
                .authorized(false)
                .action("WAIT_PAYMENT")
                .message("Veuillez effectuer le paiement de " + amount + " FCFA")
                .licensePlate(licensePlate)
                .sessionId(sessionId)
                .amountDue(amount)
                .durationMinutes(durationMinutes)
                .paymentStatus("PENDING")
                .timestamp(LocalDateTime.now().toString())
                .build();
    }

    /**
     * Réponse pour sortie après paiement confirmé
     */
    public static GateResponse exitSuccess(String licensePlate, UUID sessionId) {
        return GateResponse.builder()
                .authorized(true)
                .action("OPEN_GATE")
                .message("Paiement confirmé. Bonne route !")
                .licensePlate(licensePlate)
                .sessionId(sessionId)
                .paymentStatus("PAID")
                .timestamp(LocalDateTime.now().toString())
                .build();
    }

    /**
     * Réponse d'erreur générique
     */
    public static GateResponse error(String message) {
        return GateResponse.builder()
                .authorized(false)
                .action("DENIED")
                .message(message)
                .paymentStatus("NOT_REQUIRED")
                .timestamp(LocalDateTime.now().toString())
                .build();
    }
}