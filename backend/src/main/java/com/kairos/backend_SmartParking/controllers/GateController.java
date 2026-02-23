package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.dto.GateResponse;
import com.kairos.backend_SmartParking.services.GateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

/**
 * Contrôleur pour la gestion des portails d'entrée/sortie
 * Endpoints utilisés par les ESP32-CAM
 */
@Slf4j
@RestController
@RequestMapping("/api/gate")
@RequiredArgsConstructor
@Tag(name = "Gate Management", description = "Endpoints pour ESP32-CAM - Gestion des portails")
public class GateController {

    private final GateService gateService;

    /**
     * Endpoint ENTRÉE - Traitement d'un véhicule entrant
     * Utilisé par l'ESP32-CAM du portail d'entrée
     * 
     * @param image Image capturée par la caméra (JPEG/PNG)
     * @param gateId ID du portail (optionnel, défaut: GATE_ENTRY_1)
     * @return Réponse avec autorisation d'ouverture et ID de session
     */
    @PostMapping(value = "/entry", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(
        summary = "Traiter une entrée de véhicule (Image)",
        description = "Reçoit une image de l'ESP32-CAM, reconnaît la plaque, crée une session parking et autorise l'ouverture"
    )
    public ResponseEntity<GateResponse> processEntry(
            @Parameter(description = "Image de la plaque d'immatriculation", required = true)
            @RequestParam("image") MultipartFile image,
            
            @Parameter(description = "ID du portail d'entrée", example = "GATE_ENTRY_1")
            @RequestParam(value = "gateId", defaultValue = "GATE_ENTRY_1") String gateId
    ) {
        try {
            log.info("🚗 [ENTRY] Requête reçue du portail: {}", gateId);

            // Validation du fichier
            if (image.isEmpty()) {
                log.warn("⚠️ Image vide reçue");
                return ResponseEntity
                        .badRequest()
                        .body(GateResponse.error("Image vide ou invalide"));
            }

            // Traitement via le service
            GateResponse response = gateService.processEntry(image, gateId);

            // Retourner la réponse appropriée
            if (response.isAuthorized()) {
                log.info("✅ [ENTRY] Autorisation accordée - Session: {}", response.getSessionId());
                return ResponseEntity.ok(response);
            } else {
                log.warn("❌ [ENTRY] Autorisation refusée - Raison: {}", response.getMessage());
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(response);
            }

        } catch (Exception e) {
            log.error("❌ [ENTRY] Erreur inattendue: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(GateResponse.error("Erreur serveur: " + e.getMessage()));
        }
    }

    /**
     * Endpoint ENTRÉE - Traitement d'un véhicule entrant (Par plaque)
     * Peut être utilisé par le microservice OCR ou pour tester manuellement
     */
    @PostMapping(value = "/entry-by-plate")
    @Operation(
        summary = "Traiter une entrée de véhicule (Plaque)",
        description = "Reçoit une plaque d'immatriculation (string), crée une session parking et autorise l'ouverture"
    )
    public ResponseEntity<GateResponse> processEntryByPlate(
            @Parameter(description = "Numéro de plaque", required = true)
            @RequestParam("plate") String plate,
            
            @Parameter(description = "ID du portail d'entrée", example = "GATE_ENTRY_1")
            @RequestParam(value = "gateId", defaultValue = "GATE_ENTRY_1") String gateId
    ) {
        try {
            log.info("🚗 [ENTRY-BY-PLATE] Requête reçue pour plaque: {}", plate);

            if (plate == null || plate.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(GateResponse.error("Plaque invalide"));
            }

            GateResponse response = gateService.processEntryByPlate(plate, gateId);

            if (response.isAuthorized()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

        } catch (Exception e) {
            log.error("❌ [ENTRY-BY-PLATE] Erreur: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(GateResponse.error("Erreur serveur: " + e.getMessage()));
        }
    }

    /**
     * Endpoint SORTIE - Traitement d'un véhicule sortant
     * Utilisé par l'ESP32-CAM du portail de sortie
     * 
     * @param image Image capturée par la caméra
     * @param gateId ID du portail (optionnel, défaut: GATE_EXIT_1)
     * @return Réponse avec montant à payer ou autorisation si déjà payé
     */
    @PostMapping(value = "/exit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(
        summary = "Traiter une sortie de véhicule",
        description = "Reconnaît la plaque, calcule le montant à payer et indique si paiement requis"
    )
    public ResponseEntity<GateResponse> processExit(
            @Parameter(description = "Image de la plaque d'immatriculation", required = true)
            @RequestParam("image") MultipartFile image,
            
            @Parameter(description = "ID du portail de sortie", example = "GATE_EXIT_1")
            @RequestParam(value = "gateId", defaultValue = "GATE_EXIT_1") String gateId
    ) {
        try {
            log.info("🚙 [EXIT] Requête reçue du portail: {}", gateId);

            // Validation du fichier
            if (image.isEmpty()) {
                log.warn("⚠️ Image vide reçue");
                return ResponseEntity
                        .badRequest()
                        .body(GateResponse.error("Image vide ou invalide"));
            }

            // Traitement via le service
            GateResponse response = gateService.processExit(image, gateId);

            // Retourner la réponse appropriée
            if (response.isAuthorized()) {
                log.info("✅ [EXIT] Autorisation accordée (paiement confirmé)");
                return ResponseEntity.ok(response);
            } else if ("WAIT_PAYMENT".equals(response.getAction())) {
                log.info("💰 [EXIT] Paiement requis: {} FCFA", response.getAmountDue());
                return ResponseEntity
                        .status(HttpStatus.PAYMENT_REQUIRED)
                        .body(response);
            } else {
                log.warn("❌ [EXIT] Autorisation refusée - Raison: {}", response.getMessage());
                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(response);
            }

        } catch (Exception e) {
            log.error("❌ [EXIT] Erreur inattendue: {}", e.getMessage(), e);
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(GateResponse.error("Erreur serveur: " + e.getMessage()));
        }
    }

    /**
     * Endpoint de test de santé pour les ESP32
     */
    @GetMapping("/health")
    @Operation(summary = "Vérifier la disponibilité du service de portails")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "gate-controller");
        health.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(health);
    }

    /**
     * Rechercher une session active par plaque (pour interface de paiement)
     */
    @GetMapping("/entry/active/{plate}")
    @Operation(summary = "Rechercher une session active par plaque")
    public ResponseEntity<?> getActiveSessionByPlate(@PathVariable String plate) {
        try {
            // Utiliser une liste de statuts considérés comme "actifs"
            java.util.List<com.kairos.backend_SmartParking.enums.ParkingSessionStatus> activeStatuses = 
                java.util.Arrays.asList(
                    com.kairos.backend_SmartParking.enums.ParkingSessionStatus.ACTIVE,
                    com.kairos.backend_SmartParking.enums.ParkingSessionStatus.PAYMENT_PENDING
                );

            java.util.Optional<com.kairos.backend_SmartParking.entities.ParkingSession> session = 
                gateService.getSessionByPlateAndStatuses(plate, activeStatuses);

            if (session.isPresent()) {
                return ResponseEntity.ok(session.get());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Aucune session active trouvée pour " + plate));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
