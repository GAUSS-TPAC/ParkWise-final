package com.kairos.backend_SmartParking.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
}
