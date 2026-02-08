package com.kairos.backend_SmartParking.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlateRecognitionResponse {
    private String licensePlate;
    private Float confidence;        // 0.0 à 1.0
    private boolean success;         // Primitif pour générer isSuccess()
    private String errorMessage;
    private Long processingTimeMs;
}
