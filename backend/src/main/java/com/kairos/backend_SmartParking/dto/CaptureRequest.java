// DTO pour la requête ESP32 → Serveur
package com.kairos.backend_SmartParking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CaptureRequest {
    private String gateId;           // "GATE_ENTRY_1" ou "GATE_EXIT_1"
    private String imageBase64;      // Image en Base64
    private Long timestamp;          // Timestamp ESP32
    private String cameraId;         // Optionnel: ID de la caméra
    private Float batteryLevel;      // Optionnel: monitoring
}