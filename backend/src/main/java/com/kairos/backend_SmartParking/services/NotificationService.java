package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.GateResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Envoyer une notification en temps réel aux clients connectés (Dashboard/Gate Monitor)
     * @param response La réponse du portail à diffuser
     */
    public void notifyGateEvent(GateResponse response) {
        log.info("📢 Diffusion de l'événement gate via WebSocket: {}", response.getLicensePlate());
        messagingTemplate.convertAndSend("/topic/gate-events", response);
    }

    /**
     * Notifier d'un changement dans les statistiques globales
     */
    public void notifyStatsUpdate() {
        log.info("📢 Diffusion de la mise à jour des statistiques");
        messagingTemplate.convertAndSend("/topic/stats", "UPDATE");
    }
}
