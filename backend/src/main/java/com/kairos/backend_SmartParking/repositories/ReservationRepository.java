package com.kairos.backend_SmartParking.repositories;

import com.kairos.backend_SmartParking.entities.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {

    @Query("SELECT r FROM Reservation r WHERE r.licensePlate = :plate AND r.comeAt <= :now AND r.goAt >= :now")
    Optional<Reservation> findActiveReservation(@Param("plate") String plate, @Param("now") Instant now);

    List<Reservation> findByUserId(String userId);
}
