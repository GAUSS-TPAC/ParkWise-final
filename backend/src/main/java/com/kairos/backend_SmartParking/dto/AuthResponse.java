package com.kairos.backend_SmartParking.dto;

import com.kairos.backend_SmartParking.entities.Users;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String token;
    private Users user;
}
