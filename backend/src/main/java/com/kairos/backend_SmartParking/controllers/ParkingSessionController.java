package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.dto.DashboardStats;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@Tag(name = "Parking Sessions", description = "Gestion et statistiques des sessions de parking")
public class ParkingSessionController {

    private final ParkingSessionRepository sessionRepository;

    @GetMapping("/active")
    @Operation(summary = "Liste toutes les sessions actives")
    public ResponseEntity<List<ParkingSession>> getActiveSessions() {
        return ResponseEntity.ok(sessionRepository.findByStatus(ParkingSessionStatus.ACTIVE));
    }

    @GetMapping("/stats")
    @Operation(summary = "Récupérer les statistiques pour le dashboard")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        List<ParkingSession> allActive = sessionRepository.findByStatus(ParkingSessionStatus.ACTIVE);
        List<ParkingSession> allPending = sessionRepository.findByStatus(ParkingSessionStatus.PAYMENT_PENDING);
        List<ParkingSession> allPaid = sessionRepository.findByStatus(ParkingSessionStatus.PAID);

        long totalSpots = 120; // Valeur fixe pour l'instant
        long occupied = allActive.size() + allPending.size() + allPaid.size();
        
        // Calculer le revenu du jour (sessions payées aujourd'hui)
        BigDecimal todayRevenue = sessionRepository.findAll().stream()
                .filter(s -> s.getStatus() == ParkingSessionStatus.PAID || s.getStatus() == ParkingSessionStatus.EXITED)
                .filter(s -> s.getExitTime() != null && s.getExitTime().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .map(s -> s.getAmount() != null ? s.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Activités récentes (mélange de différents statuts)
        List<DashboardStats.RecentActivity> recentActivities = sessionRepository.findAll().stream()
                .sorted((a, b) -> b.getEntryTime().compareTo(a.getEntryTime()))
                .limit(5)
                .map(s -> {
                    String type = "ENTRÉE";
                    String desc = "Véhicule " + s.getLicensePlate() + " est entré";
                    if (s.getStatus() == ParkingSessionStatus.EXITED) {
                        type = "SORTIE";
                        desc = "Véhicule " + s.getLicensePlate() + " est sorti";
                    } else if (s.getStatus() == ParkingSessionStatus.PAID) {
                        type = "PAIEMENT";
                        desc = "Paiement reçu pour " + s.getLicensePlate();
                    }
                    
                    return DashboardStats.RecentActivity.builder()
                            .id(s.getId().toString())
                            .type(type)
                            .description(desc)
                            .timeAgo(getTimeAgo(s.getEntryTime()))
                            .status("success")
                            .build();
                })
                .collect(Collectors.toList());

        DashboardStats stats = DashboardStats.builder()
                .totalSpots(totalSpots)
                .occupiedSpots(occupied)
                .freeSpots(totalSpots - occupied)
                .todayRevenue(todayRevenue)
                .recentActivities(recentActivities)
                .build();

        return ResponseEntity.ok(stats);
    }

    private String getTimeAgo(LocalDateTime dateTime) {
        long minutes = ChronoUnit.MINUTES.between(dateTime, LocalDateTime.now());
        if (minutes < 1) return "À l'instant";
        if (minutes < 60) return "Il y a " + minutes + " min";
        long hours = minutes / 60;
        if (hours < 24) return "Il y a " + hours + " h";
        return "Il y a " + (hours / 24) + " j";
    }
}
