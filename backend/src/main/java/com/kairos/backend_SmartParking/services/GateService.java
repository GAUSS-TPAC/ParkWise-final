package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.GateResponse;
import com.kairos.backend_SmartParking.dto.PlateRecognitionResponse;
import com.kairos.backend_SmartParking.entities.Parking;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.entities.Reservation;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import com.kairos.backend_SmartParking.enums.ParkingStatus;
import com.kairos.backend_SmartParking.repositories.ParkingRepository;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import com.kairos.backend_SmartParking.repositories.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Service de gestion des portails d'entrée/sortie
 * Orchestration: ESP32 → Backend → OCR → Backend → ESP32
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GateService {

    private final PlateRecognitionService plateRecognitionService;
    private final ParkingSessionRepository sessionRepository;
    private final ParkingRepository parkingRepository;
    private final ReservationRepository reservationRepository;
    private final NotificationService notificationService;

    // Tarification: 500 FCFA par heure
    private static final BigDecimal HOURLY_RATE = new BigDecimal("500");
    private static final int MINUTES_PER_HOUR = 60;

    /**
     * Traitement d'une entrée de véhicule
     * 
     * @param imageFile Image capturée par ESP32-CAM
     * @param gateId ID du portail d'entrée
     * @return Réponse avec autorisation d'ouverture
     */
    @Transactional
    public GateResponse processEntry(MultipartFile imageFile, String gateId) {
        long startTime = System.currentTimeMillis();
        
        try {
            log.info("🚗 Traitement ENTRÉE - Portail: {}", gateId);

            // 1. Reconnaissance de la plaque via microservice OCR
            PlateRecognitionResponse ocrResult = plateRecognitionService.recognizePlateFromFile(
                    imageFile, 
                    "ENTRY"
            );

            if (!ocrResult.isSuccess() || ocrResult.getLicensePlate() == null) {
                log.warn("❌ Échec reconnaissance OCR: {}", ocrResult.getErrorMessage());
                return GateResponse.error("Plaque non reconnue. Veuillez réessayer.");
            }

            String licensePlate = ocrResult.getLicensePlate();
            log.info("✅ Plaque reconnue: {} (confiance: {})", licensePlate, ocrResult.getConfidence());

            // Appeler la méthode qui traite via la plaque
            GateResponse response = processEntryByPlate(licensePlate, gateId);
            
            // Mettre à jour le temps de traitement total (incluant l'OCR)
            response.setProcessingTimeMs(System.currentTimeMillis() - startTime);
            
            return response;

        } catch (Exception e) {
            log.error("❌ Erreur traitement entrée: {}", e.getMessage(), e);
            return GateResponse.error("Erreur système. Contactez l'administrateur.");
        }
    }

    /**
     * Traitement d'une entrée avec la plaque déjà reconnue
     * (Peut être appelé par le contrôleur ou le microservice OCR)
     */
    @Transactional
    public GateResponse processEntryByPlate(String licensePlate, String gateId) {
        long startTime = System.currentTimeMillis();
        
        try {
            // 2. Vérifier si le véhicule n'est pas déjà dans le parking
            List<ParkingSessionStatus> activeStatuses = Arrays.asList(
                    ParkingSessionStatus.ACTIVE,
                    ParkingSessionStatus.PAYMENT_PENDING
            );

            boolean alreadyInside = sessionRepository.existsByLicensePlateAndStatusIn(
                    licensePlate, 
                    activeStatuses
            );

            if (alreadyInside) {
                log.warn("⚠️ Véhicule {} déjà dans le parking", licensePlate);
                return GateResponse.error("Véhicule déjà enregistré dans le parking.");
            }

            // 3. Créer une nouvelle session de parking
            ParkingSession session = new ParkingSession();
            session.setLicensePlate(licensePlate);
            session.setEntryTime(LocalDateTime.now());
            session.setStatus(ParkingSessionStatus.ACTIVE);
            session.setEntryGateId(gateId);

            // 4. Gérer l'attribution de place (Réservation vs Ad-hoc)
            Optional<Reservation> reservation = reservationRepository.findActiveReservation(licensePlate, java.time.Instant.now());
            Parking parkingSpot = null;

            if (reservation.isPresent()) {
                log.info("📅 Réservation trouvée pour {}: Spot {}", licensePlate, reservation.get().getParkingId());
                parkingSpot = parkingRepository.findById(reservation.get().getParkingId())
                        .orElseThrow(() -> new RuntimeException("Parking réservé introuvable"));
                
                // Le spot est déjà marqué OCCUPIED par ReservationService, c'est bon.
            } else {
                // Ad-hoc: Trouver le premier spot LIBRE
                parkingSpot = parkingRepository.findAll().stream()
                        .filter(p -> p.getStatus() == ParkingStatus.FREE)
                        .findFirst()
                        .orElse(null);

                if (parkingSpot == null) {
                    log.warn("⛔ Parking COMPLET - Entrée refusée pour {}", licensePlate);
                    return GateResponse.error("Parking complet. Aucune place disponible.");
                }

                // Marquer le spot comme OCCUPIED
                parkingSpot.setStatus(ParkingStatus.OCCUPIED);
                parkingRepository.save(parkingSpot);
                log.info("🚗 Place attribuée (Ad-hoc): {}", parkingSpot.getCode());
            }

            session.setParking(parkingSpot);

            session = sessionRepository.save(session);

            log.info("✅ Session créée: {} pour plaque {}", session.getId(), licensePlate);

            // 5. Retourner la réponse d'autorisation
            GateResponse response = GateResponse.entrySuccess(
                    licensePlate,
                    0.99f, // Confiance simulée/déjà validée
                    session.getId()
            );
            response.setProcessingTimeMs(System.currentTimeMillis() - startTime);

            // 6. Envoyer notification temps réel (Dashboard/Gate Monitor)
            notificationService.notifyGateEvent(response);
            notificationService.notifyStatsUpdate();

            return response;
            
        } catch (Exception e) {
            log.error("❌ Erreur traitement entrée (par plaque): {}", e.getMessage(), e);
            throw e; // Laisser l'appelant gérer l'exception ou la wrapper
        }
    }

    /**
     * Traitement d'une sortie de véhicule
     * 
     * @param imageFile Image capturée par ESP32-CAM
     * @param gateId ID du portail de sortie
     * @return Réponse avec montant à payer ou autorisation si déjà payé
     */
    @Transactional
    public GateResponse processExit(MultipartFile imageFile, String gateId) {
        long startTime = System.currentTimeMillis();

        try {
            log.info("🚙 Traitement SORTIE - Portail: {}", gateId);

            // 1. Reconnaissance de la plaque
            PlateRecognitionResponse ocrResult = plateRecognitionService.recognizePlateFromFile(
                    imageFile,
                    "EXIT"
            );

            if (!ocrResult.isSuccess() || ocrResult.getLicensePlate() == null) {
                log.warn("❌ Échec reconnaissance OCR à la sortie");
                return GateResponse.error("Plaque non reconnue. Veuillez réessayer.");
            }

            String licensePlate = ocrResult.getLicensePlate();
            log.info("✅ Plaque reconnue à la sortie: {}", licensePlate);

            // 2. Rechercher la session active
            Optional<ParkingSession> sessionOpt = sessionRepository.findByLicensePlateAndStatus(
                    licensePlate,
                    ParkingSessionStatus.ACTIVE
            );

            if (sessionOpt.isEmpty()) {
                // Vérifier si déjà en attente de paiement
                sessionOpt = sessionRepository.findByLicensePlateAndStatus(
                        licensePlate,
                        ParkingSessionStatus.PAYMENT_PENDING
                );

                if (sessionOpt.isEmpty()) {
                    log.warn("⚠️ Aucune session active pour {}", licensePlate);
                    return GateResponse.error("Aucune session active trouvée pour ce véhicule.");
                }
            }

            ParkingSession session = sessionOpt.get();

            // 3. Marquer l'heure de sortie et calculer la durée
            if (session.getExitTime() == null) {
                session.setExitTime(LocalDateTime.now());
            }
            session.setExitGateId(gateId);

            Duration duration = Duration.between(session.getEntryTime(), session.getExitTime());
            long durationMinutes = duration.toMinutes();

            // 4. Calculer le montant à payer (500 FCFA/heure, proportionnel)
            BigDecimal amount = calculateParkingFee(durationMinutes);
            session.setAmount(amount);

            // 5. Vérifier si déjà payé
            if (session.getStatus() == ParkingSessionStatus.PAID) {
                session.setStatus(ParkingSessionStatus.EXITED);
                
                // Libérer la place de parking
                if (session.getParking() != null) {
                    Parking p = session.getParking();
                    p.setStatus(ParkingStatus.FREE);
                    parkingRepository.save(p);
                    log.info("✅ Place libérée: {}", p.getCode());
                }

                sessionRepository.save(session);

                log.info("✅ Paiement déjà effectué - Ouverture barrière");
                
                GateResponse response = GateResponse.exitSuccess(licensePlate, session.getId());
                response.setProcessingTimeMs(System.currentTimeMillis() - startTime);

                // Notification WebSocket
                notificationService.notifyGateEvent(response);
                notificationService.notifyStatsUpdate();

                return response;
            }

            // 6. Paiement requis
            session.setStatus(ParkingSessionStatus.PAYMENT_PENDING);
            sessionRepository.save(session);

            log.info("💰 Paiement requis: {} FCFA pour {} minutes", amount, durationMinutes);

            GateResponse response = GateResponse.exitPaymentRequired(
                    licensePlate,
                    session.getId(),
                    amount,
                    durationMinutes
            );
            response.setProcessingTimeMs(System.currentTimeMillis() - startTime);

            // Notification WebSocket (même si en attente de paiement, pour le moniteur)
            notificationService.notifyGateEvent(response);

            return response;

        } catch (Exception e) {
            log.error("❌ Erreur traitement sortie: {}", e.getMessage(), e);
            return GateResponse.error("Erreur système. Contactez l'administrateur.");
        }
    }

    /**
     * Calcul du montant de stationnement
     * Tarif: 500 FCFA/heure (proportionnel)
     * 
     * @param durationMinutes Durée en minutes
     * @return Montant en FCFA
     */
    private BigDecimal calculateParkingFee(long durationMinutes) {
        if (durationMinutes <= 0) {
            return BigDecimal.ZERO;
        }

        // Calcul proportionnel: (durée en minutes / 60) * 500 FCFA
        BigDecimal hours = new BigDecimal(durationMinutes)
                .divide(new BigDecimal(MINUTES_PER_HOUR), 4, RoundingMode.HALF_UP);

        BigDecimal amount = hours.multiply(HOURLY_RATE);

        // Arrondir au FCFA supérieur
        return amount.setScale(0, RoundingMode.CEILING);
    }

    /**
     * Vérifier le statut d'une session
     * 
     * @param sessionId ID de la session
     * @return Informations de la session
     */
    public Optional<ParkingSession> getSessionStatus(UUID sessionId) {
        return sessionRepository.findById(sessionId);
    }

    /**
     * Rechercher une session par plaque et statuts
     */
    public Optional<ParkingSession> getSessionByPlateAndStatuses(String plate, List<ParkingSessionStatus> statuses) {
        return sessionRepository.findActiveSessionByPlate(plate, statuses);
    }
}
