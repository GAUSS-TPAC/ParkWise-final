package com.kairos.backend_SmartParking.services;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class GateControlService {

    public void openGate(String gateId) {
        // Pour l'instant, simulation seulement
        // Plus tard: HTTP vers ESP32, MQTT, ou GPIO

        log.info("[GATE CONTROL] Opening gate: {}", gateId);

        // Simulation - À remplacer par vraie commande
        if (gateId.equals("GATE_ENTRY_1")) {
            log.info("→ Commande: OUVRIR PORTAIL ENTREE");
            // TODO: Envoyer commande HTTP à ESP32 d'entrée
        } else if (gateId.equals("GATE_EXIT_1")) {
            log.info("→ Commande: OUVRIR PORTAIL SORTIE");
            // TODO: Envoyer commande HTTP à ESP32 de sortie
        }
    }

    public void closeGate(String gateId) {
        log.info("[GATE CONTROL] Closing gate: {}", gateId);
        // Même principe que openGate
    }

    public void flashLed(String gateId, int times) {
        log.info("[GATE CONTROL] Flashing LED {} times on gate: {}", times, gateId);
        // Pour signaler à l'utilisateur
    }
}