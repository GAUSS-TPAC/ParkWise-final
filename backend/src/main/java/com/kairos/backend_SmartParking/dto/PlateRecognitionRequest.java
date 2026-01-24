package com.kairos.backend_SmartParking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlateRecognitionRequest {
    private String imageBase64;
    private String gateId;
    private String direction;        // ENTRY ou EXIT
}
