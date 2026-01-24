package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.services.GateService;
import com.kairos.backend_SmartParking.services.ParkingSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/entry")
@RequiredArgsConstructor
public class EntryController {

    private final ParkingSessionService sessionService;
    private final GateService gateService;

    @PostMapping
    public void vehicleEntry(
            @RequestParam String plate,
            @RequestParam String parkingCode
    ) {
        sessionService.vehicleEntry(plate, parkingCode);
        gateService.openEntryGate(plate);
    }
}
