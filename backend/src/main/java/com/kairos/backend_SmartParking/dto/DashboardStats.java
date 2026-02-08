package com.kairos.backend_SmartParking.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardStats {
    private long totalSpots;
    private long occupiedSpots;
    private long freeSpots;
    private BigDecimal todayRevenue;
    private List<RecentActivity> recentActivities;

    @Data
    @Builder
    public static class RecentActivity {
        private String id;
        private String type; // ENTRY, EXIT, PAYMENT
        private String description;
        private String timeAgo;
        private String status;
    }
}
