package com.kairos.backend_SmartParking.entities;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
public class ParkingGate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String name;          // Portail Entrée / Sortie

    @Column(nullable = false)
    private String type;          // ENTRY | EXIT

    @Column(nullable = false, unique = true)
    private String ipAddress;     // IP ESP32

    @Column(nullable = false)
    private String status;        // ONLINE | OFFLINE | MAINTENANCE

    private LocalDateTime lastSeen;
}
