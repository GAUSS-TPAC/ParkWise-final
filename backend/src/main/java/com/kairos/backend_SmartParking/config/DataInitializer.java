package com.kairos.backend_SmartParking.config;

import com.kairos.backend_SmartParking.entities.*;
import com.kairos.backend_SmartParking.enums.*;
import com.kairos.backend_SmartParking.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final ParkingRepository parkingRepository;
    private final CarRepository carRepository;
    private final ParkingSessionRepository sessionRepository;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            // 1. Initialiser les utilisateurs
            if (userRepository.count() == 0) {
                Users admin = new Users();
                admin.setUsername("admin");
                admin.setFullName("Adrien Admin");
                admin.setEmail("admin@parkwise.cm");
                admin.setPassword("admin123"); // En prod, utilisez BCrypt
                admin.setRole("admin");
                userRepository.save(admin);

                Users user1 = new Users();
                user1.setUsername("alan");
                user1.setFullName("Alan Tchapda");
                user1.setEmail("alan@example.com");
                user1.setPhone("+237 600 00 00 01");
                user1.setPassword("password");
                user1.setRole("user");
                userRepository.save(user1);

                Users user2 = new Users();
                user2.setUsername("sarah");
                user2.setFullName("Sarah Smith");
                user2.setEmail("sarah@example.com");
                user2.setPhone("+237 600 00 00 02");
                user2.setPassword("password");
                user2.setRole("user");
                userRepository.save(user2);

                // 2. Initialiser les parkings (Zones A et B)
                if (parkingRepository.count() == 0) {
                    for (int i = 1; i <= 5; i++) {
                        parkingRepository.save(new Parking("A-" + i, ParkingStatus.FREE, 500.0, ParkingType.REGULAR, "Zone A"));
                    }
                    for (int i = 1; i <= 5; i++) {
                        parkingRepository.save(new Parking("B-" + i, ParkingStatus.FREE, 750.0, ParkingType.VIP, "Zone B"));
                    }
                }

                // 3. Initialiser les voitures pour les utilisateurs
                Cars car1 = new Cars();
                car1.setModele("Toyota Camry");
                car1.setUser(user1);
                carRepository.save(car1);

                Cars car2 = new Cars();
                car2.setModele("Mercedes C300");
                car2.setUser(user2);
                carRepository.save(car2);

                // 4. Initialiser quelques sessions de parking
                if (sessionRepository.count() == 0) {
                    // Session Active (Alan est là depuis 45 min)
                    ParkingSession s1 = new ParkingSession();
                    s1.setLicensePlate("CE-123-AA");
                    s1.setParking(parkingRepository.findById("A-1").orElse(null));
                    s1.setUserId(user1.getId());
                    s1.setEntryTime(LocalDateTime.now().minusMinutes(45));
                    s1.setStatus(ParkingSessionStatus.ACTIVE);
                    sessionRepository.save(s1);
                    
                    // Mettre à jour le statut du parking
                    Parking p1 = parkingRepository.findById("A-1").get();
                    p1.setStatus(ParkingStatus.OCCUPIED);
                    parkingRepository.save(p1);

                    // Session en attente de paiement (Sarah veut sortir)
                    ParkingSession s2 = new ParkingSession();
                    s2.setLicensePlate("LT-987-ZZ");
                    s2.setParking(parkingRepository.findById("B-1").orElse(null));
                    s2.setUserId(user2.getId());
                    s2.setEntryTime(LocalDateTime.now().minusHours(2));
                    s2.setAmount(new BigDecimal("1500"));
                    s2.setStatus(ParkingSessionStatus.PAYMENT_PENDING);
                    sessionRepository.save(s2);

                    Parking p2 = parkingRepository.findById("B-1").get();
                    p2.setStatus(ParkingStatus.OCCUPIED);
                    parkingRepository.save(p2);

                    // Session Terminée (Sortie il y a 10 min)
                    ParkingSession s3 = new ParkingSession();
                    s3.setLicensePlate("SW-456-BB");
                    s3.setParking(parkingRepository.findById("A-2").orElse(null));
                    s3.setEntryTime(LocalDateTime.now().minusHours(1));
                    s3.setExitTime(LocalDateTime.now().minusMinutes(10));
                    s3.setAmount(new BigDecimal("500"));
                    s3.setStatus(ParkingSessionStatus.EXITED);
                    sessionRepository.save(s3);
                }

                System.out.println("✅ Base de données initialisée avec succès !");
            }
        };
    }
}
