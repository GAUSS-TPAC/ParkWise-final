package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.dto.PaymentCreateRequest;
import com.kairos.backend_SmartParking.entities.Parking;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import com.kairos.backend_SmartParking.repositories.ParkingRepository;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import com.kairos.backend_SmartParking.repositories.PaymentRepository;
import com.kairos.backend_SmartParking.entities.Payment;
import com.kairos.backend_SmartParking.enums.PaymentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ParkingSessionRepository sessionRepository;
    private final ParkingRepository parkingRepository;


    public Payment simulatePayment(UUID sessionId) {

        ParkingSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session introuvable"));

        if (session.getStatus() != ParkingSessionStatus.PAYMENT_PENDING) {
            throw new IllegalStateException("Paiement non autorisé");
        }

        Payment payment = new Payment();
        payment.setUserId(session.getUserId());
        payment.setAmount(session.getAmount());
        payment.setPaymentStatus(PaymentStatus.COMPLETED);

        paymentRepository.save(payment);

        session.setPayment(payment);
        session.setStatus(ParkingSessionStatus.PAID);
        sessionRepository.save(session);

        return payment;
    }

    public Payment create(PaymentCreateRequest request, String code) {

        // Récupérer le parking pour connaître le prix par heure
        Parking parking = parkingRepository.findById(code)
                .orElseThrow(() -> new RuntimeException("Parking introuvable"));

        // Calcul du montant
        BigDecimal amount = BigDecimal.valueOf(request.getDurationHours() * parking.getPricePerHour());

        Payment payment = new Payment(
                request.getUserId(),
                amount,
                request.getModePaiement()
        );

        payment.setPaymentStatus(PaymentStatus.PENDING);

        return paymentRepository.save(payment);
    }



    public Payment updateStatus(UUID id, PaymentStatus status) {
        Payment p = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paiement introuvable"));
        p.setPaymentStatus(status);
        return paymentRepository.save(p);
    }

    public Payment get(UUID id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paiement introuvable"));
    }
}
