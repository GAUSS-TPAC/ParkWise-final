package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.entities.Parking;
import com.kairos.backend_SmartParking.entities.Reservation;
import com.kairos.backend_SmartParking.enums.ParkingStatus;
import com.kairos.backend_SmartParking.repositories.ParkingRepository;
import com.kairos.backend_SmartParking.repositories.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final ParkingRepository parkingRepository;

    /** Crée une réservation et marque le parking comme occupé */
    //plus tard on pourra attribuer automatiquement une place libre sur le parking

    public Reservation createReservation(String userId, String parkingCode, int durationHours, String licensePlate, Instant startTime) {
        Parking parking = parkingRepository.findById(parkingCode)
                .orElseThrow(() -> new RuntimeException("Parking introuvable"));

        // Vérification basique (pour l'instant, on suppose que si c'est futur, c'est ok, ou on devrait vérifier les conflits)
        // Pour faire simple et robuste: On laisse le status du parking géré dynamiquement ou on l'occupe seulement si c'est MAINTENANT.
        // Ici, on garde la logique existante : Marquer OCCUPIED immédiatement si c'est proche de maintenant, sinon RESERVED ?
        // Pour Simplifier "Fixing Reservation Flow": On accepte la date.

        Reservation reservation = new Reservation();
        reservation.setUserId(userId);
        reservation.setParkingId(parkingCode);
        reservation.setComeAt(startTime != null ? startTime : Instant.now());
        reservation.setDurationHours(durationHours);
        reservation.setLicensePlate(licensePlate);

        // Marquer le parking comme RESERVE
        parking.setStatus(ParkingStatus.RESERVED);
        parkingRepository.save(parking);

        return reservationRepository.save(reservation);
    }

    /** Récupère une réservation par ID */
    public Reservation findById(UUID id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation introuvable"));
    }

    /** Liste toutes les réservations */
    public List<Reservation> findAll() {
        return reservationRepository.findAll();
    }

    /** Liste les réservations d'un utilisateur */
    public List<Reservation> findByUserId(String userId) {
        return reservationRepository.findByUserId(userId);
    }

    /** Supprime une réservation et libère le parking*/
    public void deleteReservation(UUID id) {
        Reservation reservation = findById(id);
        Parking parking = parkingRepository.findById(reservation.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking introuvable"));
        parking.setStatus(ParkingStatus.FREE);
        parkingRepository.save(parking);

        reservationRepository.deleteById(id);
    }

    /** Calcule la date/heure de fin à partir de comeAt et durationHours */
    public Instant calculateEndTime(Reservation reservation) {
        return reservation.getComeAt().plusSeconds(reservation.getDurationHours() * 3600L);
    }

    /**
     * Met à jour la durée de la réservation
     */
    public Reservation updateDuration(UUID id, int newDurationHours) {
        Reservation reservation = findById(id);
        reservation.setDurationHours(newDurationHours);
        return reservationRepository.save(reservation);
    }
}
