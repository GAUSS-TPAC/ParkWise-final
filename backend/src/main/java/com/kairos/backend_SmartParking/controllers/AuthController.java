package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.dto.AuthResponse;
import com.kairos.backend_SmartParking.dto.LoginRequest;
import com.kairos.backend_SmartParking.entities.Users;
import com.kairos.backend_SmartParking.repositories.UserRepository;
import com.kairos.backend_SmartParking.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        java.util.Optional<Users> userOpt = userRepository.findByEmail(request.getEmail());
        
        if (userOpt.isPresent() && userOpt.get().getPassword().equals(request.getPassword())) {
            Users user = userOpt.get();
            AuthResponse response = new AuthResponse("mock-jwt-token-" + UUID.randomUUID(), user);
            return ResponseEntity.ok(response);
        }
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Identifiants invalides");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Users user) {
        try {
            Users savedUser = userService.create(user);
            // On connecte l'utilisateur directement après l'inscription
            return ResponseEntity.ok(new AuthResponse("mock-jwt-token-" + UUID.randomUUID(), savedUser));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
