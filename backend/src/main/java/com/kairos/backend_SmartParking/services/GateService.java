package com.kairos.backend_SmartParking.services;

import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class GateService {

    public void openEntryGate(String plate) {
        System.out.println("🚪 [ENTRÉE] Portail ouvert pour " + plate);
    }

    public void openExitGate(UUID sessionId) {
        System.out.println("🚪 [SORTIE] Portail ouvert pour session " + sessionId);
    }
}
