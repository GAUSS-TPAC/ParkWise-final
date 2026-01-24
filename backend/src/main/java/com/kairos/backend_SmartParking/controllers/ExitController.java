package com.kairos.backend_SmartParking.controllers;

import com.kairos.backend_SmartParking.services.GateService;
import com.kairos.backend_SmartParking.services.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/exit")
@RequiredArgsConstructor
public class ExitController {

    private final PaymentService paymentService;
    private final GateService gateService;

    @PostMapping("/{sessionId}/pay-and-exit")
    public void payAndExit(@PathVariable UUID sessionId) {

        paymentService.simulatePayment(sessionId);
        gateService.openExitGate(sessionId);
    }
}
