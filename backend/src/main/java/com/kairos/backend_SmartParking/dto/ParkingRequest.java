package com.kairos.backend_SmartParking.dto;

import com.kairos.backend_SmartParking.enums.ParkingStatus;
import com.kairos.backend_SmartParking.enums.ParkingType;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ParkingRequest {
    @NotBlank
    private String code;

    private ParkingStatus status;
    private String location;
    private ParkingType type; // "REGULAR", "VIP", "HANDICAPPED"
    private Double pricePerHour;


}