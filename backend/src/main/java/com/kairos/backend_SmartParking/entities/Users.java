package com.kairos.backend_SmartParking.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users")
@Data
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String username;

    private String fullName;

    private String email;

    private String phone;

    private String password;

    private String role = "user";

    private String status = "active";

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Cars> cars;


    private LocalDateTime registered = LocalDateTime.now();

    // Constructeurs, getters, setters...


    public Users() {
    }


}