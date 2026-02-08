package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.dto.GateResponse;
import com.kairos.backend_SmartParking.entities.Payment;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ModePaiement;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import com.kairos.backend_SmartParking.services.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Contrôleur pour la gestion des paiements
 * Utilisé par le frontend et potentiellement par l'ESP32 après paiement
 */
@Slf4j
@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Tag(name = "Payment Management", description = "Gestion des paiements de stationnement")
public class PaymentController {

    private final PaymentService paymentService;
    private final ParkingSessionRepository sessionRepository;

    /**
     * Simuler un paiement pour une session
     * Endpoint principal pour le frontend
     * 
     * @param request Requête de paiement
     * @return Résultat du paiement
     */
    @PostMapping("/process")
    @Operation(
        summary = "Traiter un paiement",
        description = "Simule un paiement pour une session de parking en attente"
    )
    public ResponseEntity<PaymentResponse> processPayment(@RequestBody PaymentRequest request) {
        try {
            log.info("💳 Requête paiement reçue - Session: {}", request.getSessionId());

            // Valider la requête
            if (request.getSessionId() == null) {
                return ResponseEntity
                        .badRequest()
                        .body(PaymentResponse.error("ID de session requis"));
            }

            // Traiter le paiement
            Payment payment = paymentService.processPayment(
                    request.getSessionId(),
                    request.getModePaiement() != null ? request.getModePaiement() : ModePaiement.MOBILE_MONEY,
                    request.getUserId()
            );

            log.info("✅ Paiement {} traité avec succès", payment.getId());

            return ResponseEntity.ok(PaymentResponse.success(payment));

        } catch (IllegalArgumentException e) {
            log.warn("⚠️ Requête invalide: {}", e.getMessage());
            return ResponseEntity
                    .badRequest()
                    .body(PaymentResponse.error(e.getMessage()));

        } catch (IllegalStateException e) {
            log.warn("⚠️ État invalide: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(PaymentResponse.error(e.getMessage()));

        } catch (Exception e) {
            log.error("❌ Erreur traitement paiement: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(PaymentResponse.error("Erreur serveur: " + e.getMessage()));
        }
    }

    /**
     * Simuler un paiement simple (pour tests rapides)
     * 
     * @param sessionId ID de la session
     * @return Résultat du paiement
     */
    @PostMapping("/simulate/{sessionId}")
    @Operation(
        summary = "Simuler un paiement rapide",
        description = "Simule un paiement automatique pour une session (mode test)"
    )
    public ResponseEntity<Map<String, Object>> simulatePayment(
            @Parameter(description = "ID de la session parking")
            @PathVariable UUID sessionId
    ) {
        try {
            log.info("🎭 Simulation paiement - Session: {}", sessionId);

            boolean success = paymentService.simulatePayment(sessionId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", success);
            response.put("sessionId", sessionId);
            response.put("message", success ? "Paiement simulé avec succès" : "Échec simulation");
            response.put("timestamp", java.time.LocalDateTime.now().toString());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("❌ Erreur simulation: {}", e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(error);
        }
    }

    /**
     * Vérifier le statut de paiement d'une session
     * Utilisé par l'ESP32 pour savoir s'il peut ouvrir la barrière
     * 
     * @param sessionId ID de la session
     * @return Statut du paiement et autorisation d'ouverture
     */
    @GetMapping("/status/{sessionId}")
    @Operation(
        summary = "Vérifier le statut de paiement",
        description = "Retourne le statut de paiement et l'autorisation d'ouverture de barrière"
    )
    public ResponseEntity<GateResponse> checkPaymentStatus(
            @Parameter(description = "ID de la session parking")
            @PathVariable UUID sessionId
    ) {
        try {
            log.info("🔍 Vérification statut paiement - Session: {}", sessionId);

            Optional<ParkingSession> sessionOpt = sessionRepository.findById(sessionId);

            if (sessionOpt.isEmpty()) {
                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(GateResponse.error("Session introuvable"));
            }

            ParkingSession session = sessionOpt.get();
            boolean isPaid = paymentService.isSessionPaid(sessionId);

            if (isPaid) {
                log.info("✅ Session {} payée - Autorisation d'ouverture", sessionId);
                return ResponseEntity.ok(
                        GateResponse.exitSuccess(session.getLicensePlate(), sessionId)
                );
            } else {
                log.info("⏳ Session {} en attente de paiement", sessionId);
                return ResponseEntity
                        .status(HttpStatus.PAYMENT_REQUIRED)
                        .body(GateResponse.exitPaymentRequired(
                                session.getLicensePlate(),
                                sessionId,
                                session.getAmount(),
                                session.getExitTime() != null 
                                    ? java.time.Duration.between(session.getEntryTime(), session.getExitTime()).toMinutes()
                                    : 0L
                        ));
            }

        } catch (Exception e) {
            log.error("❌ Erreur vérification statut: {}", e.getMessage());
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(GateResponse.error("Erreur serveur"));
        }
    }

    // ============= DTOs internes =============

    @Data
    public static class PaymentRequest {
        private UUID sessionId;
        private ModePaiement modePaiement;
        private UUID userId;
    }

    @Data
    public static class PaymentResponse {
        private boolean success;
        private String message;
        private UUID paymentId;
        private UUID sessionId;
        private String amount;
        private String timestamp;

        public static PaymentResponse success(Payment payment) {
            PaymentResponse response = new PaymentResponse();
            response.setSuccess(true);
            response.setMessage("Paiement effectué avec succès");
            response.setPaymentId(payment.getId());
            response.setAmount(payment.getAmount().toString() + " FCFA");
            response.setTimestamp(java.time.LocalDateTime.now().toString());
            return response;
        }

        public static PaymentResponse error(String message) {
            PaymentResponse response = new PaymentResponse();
            response.setSuccess(false);
            response.setMessage(message);
            response.setTimestamp(java.time.LocalDateTime.now().toString());
            return response;
        }
    }
}
