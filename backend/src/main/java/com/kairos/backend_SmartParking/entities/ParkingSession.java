package com.kairos.backend_SmartParking.entities;

import com.kairos.backend_SmartParking.enums.ParkingStatus;
import jakarta.persistence.*;


import java.time.LocalDateTime;
import java.util.UUID;

@Entity
public class ParkingSession {

    @Id
    private UUID id;

    private String licensePlate;

    @ManyToOne
    private Parking parking;

    private LocalDateTime entryTime;
    private LocalDateTime exitTime;

    @Enumerated(EnumType.STRING)
    private ParkingStatus status;
    // ACTIVE, PAYMENT_PENDING, PAID, EXITED

    @OneToOne
    private Payment payment;

    public ParkingSession() {
        this.id = UUID.randomUUID();
        this.entryTime = LocalDateTime.now();
        this.status = ParkingStatus.OCCUPIED;
    }
}

