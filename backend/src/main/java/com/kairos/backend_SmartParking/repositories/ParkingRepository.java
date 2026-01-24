package com.kairos.backend_SmartParking.repositories;

import com.kairos.backend_SmartParking.entities.Parking;
import com.kairos.backend_SmartParking.enums.ParkingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingRepository extends JpaRepository<Parking, String> {

    // 1. Existence par code (déjà présent)
    boolean existsByCode(String code);

    // 2. NOUVEAU: Trouver le premier parking libre
    @Query("SELECT p FROM Parking p WHERE p.status = 'FREE' ORDER BY p.code ASC")
    Optional<Parking> findFirstFreeParking();

    // 3. NOUVEAU: Trouver par statut
    List<Parking> findByStatus(ParkingStatus status);

    // 4. NOUVEAU: Compter les places libres
    @Query("SELECT COUNT(p) FROM Parking p WHERE p.status = 'FREE'")
    long countFreeSpots();

    // 5. NOUVEAU: Compter les places occupées
    @Query("SELECT COUNT(p) FROM Parking p WHERE p.status = 'OCCUPIED'")
    long countOccupiedSpots();

    // 6. NOUVEAU: Trouver un parking par code avec vérification
    @Query("SELECT p FROM Parking p WHERE p.code = :code AND p.status = :status")
    Optional<Parking> findByCodeAndStatus(
            @Param("code") String code,
            @Param("status") ParkingStatus status
    );

    // 7. NOUVEAU: Libérer un parking (mise à jour en une requête)
    @Query("UPDATE Parking p SET p.status = 'FREE' WHERE p.code = :code")
    void freeParkingSpot(@Param("code") String code);

    // 8. NOUVEAU: Occuper un parking (mise à jour en une requête)
    @Query("UPDATE Parking p SET p.status = 'OCCUPIED' WHERE p.code = :code")
    void occupyParkingSpot(@Param("code") String code);

    // Méthode CORRECTE pour trouver le premier parking libre
    Optional<Parking> findFirstByStatus(ParkingStatus status);
}