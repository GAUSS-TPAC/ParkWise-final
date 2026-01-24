package com.kairos.backend_SmartParking.controllers.esp32;

import com.kairos.backend_SmartParking.dto.CaptureRequest;
import com.kairos.backend_SmartParking.dto.GateResponse;
import com.kairos.backend_SmartParking.dto.GateStatus;
import com.kairos.backend_SmartParking.services.ESP32GateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/esp32")
@RequiredArgsConstructor
public class ESP32Controller {

    private final ESP32GateService gateService;

    @PostMapping("/capture")
    public ResponseEntity<GateResponse> handleCapture(
            @RequestBody CaptureRequest request,
            @RequestHeader("X-ESP32-API-Key") String apiKey) {

        // 1. Authentification simple
        if (!isValidApiKey(apiKey)) {
            return ResponseEntity.status(401).build();
        }

        // 2. Traitement selon le portail (entrée ou sortie)
        GateResponse response = gateService.processCapture(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{gateId}/status")
    public ResponseEntity<GateStatus> getGateStatus(
            @PathVariable String gateId,
            @RequestHeader("X-ESP32-API-Key") String apiKey) {

        if (!isValidApiKey(apiKey)) {
            return ResponseEntity.status(401).build();
        }

        GateStatus status = gateService.getGateStatus(gateId);
        return ResponseEntity.ok(status);
    }

    private boolean isValidApiKey(String apiKey) {
        // Configuration simple pour débuter
        String validKey = System.getenv("ESP32_API_KEY") != null
                ? System.getenv("ESP32_API_KEY")
                : "ESP32-SECRET-KEY-123";

        return validKey.equals(apiKey);
    }
}

