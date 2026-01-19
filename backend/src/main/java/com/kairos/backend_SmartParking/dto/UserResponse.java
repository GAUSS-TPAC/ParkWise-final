package com.kairos.backend_SmartParking.dto;

import java.util.List;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String fullName, // Changé de username à fullName
        String email,
        String phone,
        String role,
        String status,
        List<CarResponse> cars
) {

    public UserResponse( UUID id, String fullName, List<CarResponse> cars) {
        this(id, fullName, "", "", "", "", cars);
    }
}