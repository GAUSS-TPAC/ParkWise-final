package com.kairos.backend_SmartParking.repositories;

import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ParkingSessionRepository extends JpaRepository<ParkingSession, UUID> {

    // 1. Session active par plaque (pour entrée/sortie automatisée)
    Optional<ParkingSession> findByLicensePlateAndStatus(
            @Param("licensePlate") String licensePlate,
            @Param("status") ParkingSessionStatus status
    );

    // 2. Sessions actives d'un utilisateur (pour frontend React)
    List<ParkingSession> findByUserIdAndStatus(
            @Param("userId") UUID userId,
            @Param("status") ParkingSessionStatus status
    );

    // 3. Trouver une session par ID avec statut spécifique
    Optional<ParkingSession> findByIdAndStatus(
            @Param("id") UUID id,
            @Param("status") ParkingSessionStatus status
    );

    // 4. NOUVEAU: Trouver une session active par plaque (optimisé pour sortie)
    @Query("SELECT ps FROM ParkingSession ps WHERE ps.licensePlate = :licensePlate AND ps.status IN :statusList ORDER BY ps.entryTime DESC")
    Optional<ParkingSession> findActiveSessionByPlate(
            @Param("licensePlate") String licensePlate,
            @Param("statusList") List<ParkingSessionStatus> statusList
    );

    // 5. NOUVEAU: Sessions avec paiement en attente
    List<ParkingSession> findByStatus(ParkingSessionStatus status);

    // 6. NOUVEAU: Vérifier si véhicule est déjà dans le parking (sécurité)
    boolean existsByLicensePlateAndStatusIn(
            @Param("licensePlate") String licensePlate,
            @Param("statusList") List<ParkingSessionStatus> statusList
    );

    // 7. NOUVEAU: Sessions d'un parking spécifique
    List<ParkingSession> findByParkingCodeAndStatus(
            @Param("parkingCode") String parkingCode,
            @Param("status") ParkingSessionStatus status
    );
}