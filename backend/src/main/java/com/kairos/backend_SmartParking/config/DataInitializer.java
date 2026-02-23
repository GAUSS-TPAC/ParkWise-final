package com.kairos.backend_SmartParking.config;

import com.kairos.backend_SmartParking.entities.Users;
import com.kairos.backend_SmartParking.enums.UserRole;
import com.kairos.backend_SmartParking.repositories.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Optional;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    public CommandLineRunner initData(UserRepository userRepository) {
        return args -> {
            log.info("Checking for default admin account...");
            
            // Vérifier si un compte avec le rôle ADMIN existe
            boolean adminExists = userRepository.findAll().stream()
                    .anyMatch(u -> "ADMIN".equalsIgnoreCase(u.getRole()));

            if (!adminExists) {
                log.info("No admin found. Creating default admin account.");
                
                Users admin = new Users();
                admin.setUsername("admin");
                admin.setEmail("admin@parkwise.com");
                admin.setPassword("admin"); // Mot de passe par défaut
                admin.setRole("ADMIN");     // Rôle ADMIN
                admin.setFullName("Admin System");
                admin.setStatus("active");
                
                userRepository.save(admin);
                log.info("Default admin created: username=admin, password=admin");
            } else {
                log.info("Admin account already exists.");
            }
        };
    }
}
