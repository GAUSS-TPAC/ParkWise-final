package com.kairos.backend_SmartParking.dto;

import lombok.Data;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GateStatus {
    private String gateId;
    private String status;          // ONLINE, OFFLINE, MAINTENANCE
    private LocalDateTime lastSeen;
    private String lastAction;
}
