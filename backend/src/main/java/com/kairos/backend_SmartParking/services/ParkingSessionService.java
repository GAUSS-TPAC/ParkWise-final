package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.entities.Parking;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import com.kairos.backend_SmartParking.enums.ParkingStatus;
import com.kairos.backend_SmartParking.repositories.ParkingRepository;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ParkingSessionService {

    private final ParkingSessionRepository sessionRepository;
    private final ParkingRepository parkingRepository;

    public ParkingSession vehicleEntry(String plate, String parkingCode) {

        Parking parking = parkingRepository.findById(parkingCode)
                .orElseThrow(() -> new RuntimeException("Parking introuvable"));

        if (parking.getStatus() != ParkingStatus.FREE) {
            throw new IllegalStateException("Parking occupé");
        }

        ParkingSession session = new ParkingSession();
        session.setLicensePlate(plate);
        session.setParking(parking);
        session.setStatus(ParkingSessionStatus.ACTIVE);

        parking.setStatus(ParkingStatus.OCCUPIED);

        parkingRepository.save(parking);
        return sessionRepository.save(session);
    }

    public UUID createSession(String licensePlate, String gateId, LocalDateTime entryTime) {
        ParkingSession session = new ParkingSession();
        session.setLicensePlate(licensePlate);
        session.setEntryTime(entryTime);
        session.setStatus(ParkingSessionStatus.ACTIVE);

        // Trouver un parking libre
        Parking freeParking = findFreeParking();
        session.setParking(freeParking);

        // Mettre à jour le statut du parking
        freeParking.setStatus(ParkingStatus.OCCUPIED);
        parkingRepository.save(freeParking);

        ParkingSession saved = sessionRepository.save(session);
        return saved.getId();
    }

    public ParkingSession findActiveSessionByPlate(String licensePlate) {
        return sessionRepository.findByLicensePlateAndStatus(
                licensePlate,
                ParkingSessionStatus.ACTIVE
        ).orElse(null);
    }

    public BigDecimal stopTimerAndCalculateAmount(UUID sessionId) {
        ParkingSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session non trouvée"));

        // Arrêter le timer
        session.setExitTime(LocalDateTime.now());

        // Calculer le montant avec BigDecimal
        long hours = calculateHours(session.getEntryTime(), session.getExitTime());
        BigDecimal hourlyRate = new BigDecimal("2.00"); // Tarif horaire
        BigDecimal amount = hourlyRate.multiply(new BigDecimal(hours));

        // Convertir en Integer si votre ParkingSession utilise Integer
        session.setAmount(amount);
        session.setStatus(ParkingSessionStatus.PAYMENT_PENDING);

        sessionRepository.

                save(session);
        return amount;
    }


    private Parking findFreeParking() {


        return parkingRepository.findFirstByStatus(ParkingStatus.FREE)
                .orElseThrow(() -> new RuntimeException("Aucune place de parking libre"));
    }

    private long calculateHours(LocalDateTime start, LocalDateTime end) {
        Duration duration = Duration.between(start, end);
        long minutes = duration.toMinutes();
        // Arrondir à l'heure supérieure
        return (minutes + 59) / 60; // Ex: 61 minutes → 2 heures
    }
}
