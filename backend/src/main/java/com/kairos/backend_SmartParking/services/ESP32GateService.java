package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.CaptureRequest;
import com.kairos.backend_SmartParking.dto.GateResponse;
import com.kairos.backend_SmartParking.dto.GateStatus;
import com.kairos.backend_SmartParking.dto.PlateRecognitionResponse;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.services.PlateRecognitionService;
import com.kairos.backend_SmartParking.services.ParkingSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ESP32GateService {

    private final PlateRecognitionService plateRecognitionService;
    private final ParkingSessionService parkingSessionService;
    private final GateControlService gateControlService;

    public GateResponse processCapture(CaptureRequest request) {
        log.info("Processing capture from gate: {}", request.getGateId());

        // Déterminer si c'est une entrée ou sortie
        boolean isEntry = request.getGateId().equals("GATE_ENTRY_1");

        try {
            // 1. Reconnaissance de plaque via Python microservice
            PlateRecognitionResponse recognition = plateRecognitionService
                    .recognizePlate(request.getImageBase64(), isEntry ? "ENTRY" : "EXIT");

            if (!recognition.getSuccess()) {
                log.warn("Plate recognition failed: {}", recognition.getErrorMessage());
                return createRetryResponse("Reconnaissance échouée. Veuillez réessayer.");
            }

            String licensePlate = recognition.getLicensePlate();
            log.info("Plate recognized: {} with confidence: {}",
                    licensePlate, recognition.getConfidence());

            // 2. Traitement selon entrée ou sortie
            if (isEntry) {
                return processEntry(request.getGateId(), licensePlate);
            } else {
                return processExit(request.getGateId(), licensePlate);
            }

        } catch (Exception e) {
            log.error("Error processing capture: {}", e.getMessage(), e);
            return createErrorResponse("Erreur système. Contactez l'administrateur.");
        }
    }

    private GateResponse processEntry(String gateId, String licensePlate) {
        log.info("Processing ENTRY for plate: {}", licensePlate);

        // 1. Créer une nouvelle session parking
        UUID sessionId = parkingSessionService.createSession(
                licensePlate,
                gateId,
                LocalDateTime.now()
        );

        // 2. Ouvrir le portail d'entrée
        gateControlService.openGate(gateId);

        // 3. Retourner réponse à ESP32
        return GateResponse.builder()
                .action("OPEN")
                .message("Portail d'entrée ouvert")
                .sessionId(sessionId)
                .licensePlate(licensePlate)
                .build();
    }

    private GateResponse processExit(String gateId, String licensePlate) {
        log.info("Processing EXIT for plate: {}", licensePlate);

        // 1. Trouver la session active
        ParkingSession activeSession = parkingSessionService
                .findActiveSessionByPlate(licensePlate);

        if (activeSession == null) {
            log.warn("No active session found for plate: {}", licensePlate);
            return GateResponse.builder()
                    .action("DENY")
                    .message("Aucune session active trouvée")
                    .licensePlate(licensePlate)
                    .build();
        }

        // 2. Arrêter le compteur et calculer montant
        BigDecimal amount = parkingSessionService.stopTimerAndCalculateAmount(
                activeSession.getId()
        );

        // 3. Vérifier si déjà payé
        if (activeSession.getStatus().equals("PAID")) {
            // Déjà payé → ouvrir directement
            gateControlService.openGate(gateId);

            return GateResponse.builder()
                    .action("OPEN")
                    .message("Portail de sortie ouvert")
                    .sessionId(activeSession.getId())
                    .licensePlate(licensePlate)
                    .paymentStatus("PAID")
                    .build();
        } else {
            // En attente de paiement
            return GateResponse.builder()
                    .action("WAIT")
                    .message("Veuillez procéder au paiement")
                    .sessionId(activeSession.getId())
                    .licensePlate(licensePlate)
                    .amount(amount)
                    .paymentStatus("PENDING")
                    .build();
        }
    }

    private GateResponse createRetryResponse(String message) {
        return GateResponse.builder()
                .action("RETRY")
                .message(message)
                .build();
    }

    private GateResponse createErrorResponse(String message) {
        return GateResponse.builder()
                .action("CLOSE")
                .message(message)
                .build();
    }

    public GateStatus getGateStatus(String gateId) {
        // Implémenter selon vos besoins
        return GateStatus.builder()
                .gateId(gateId)
                .status("ONLINE")
                .lastSeen(LocalDateTime.now())
                .lastAction("CAPTURE")
                .build();
    }
}