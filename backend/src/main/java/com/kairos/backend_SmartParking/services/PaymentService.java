package com.kairos.backend_SmartParking.services;

import com.kairos.backend_SmartParking.entities.Payment;
import com.kairos.backend_SmartParking.entities.ParkingSession;
import com.kairos.backend_SmartParking.enums.ModePaiement;
import com.kairos.backend_SmartParking.enums.PaymentStatus;
import com.kairos.backend_SmartParking.enums.ParkingSessionStatus;
import com.kairos.backend_SmartParking.repositories.PaymentRepository;
import com.kairos.backend_SmartParking.repositories.ParkingSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

/**
 * Service de gestion des paiements
 * Gère la simulation de paiement et la mise à jour des sessions
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ParkingSessionRepository sessionRepository;
    private final NotificationService notificationService;

    /**
     * Simuler un paiement pour une session de parking
     * 
     * @param sessionId ID de la session parking
     * @param modePaiement Mode de paiement (MOBILE_MONEY, CARD, CASH)
     * @param userId ID de l'utilisateur (optionnel)
     * @return Payment créé
     */
    @Transactional
    public Payment processPayment(UUID sessionId, ModePaiement modePaiement, UUID userId) {
        log.info("💳 Traitement paiement - Session: {}, Mode: {}", sessionId, modePaiement);

        // 1. Récupérer la session
        Optional<ParkingSession> sessionOpt = sessionRepository.findById(sessionId);
        
        if (sessionOpt.isEmpty()) {
            log.error("❌ Session {} introuvable", sessionId);
            throw new IllegalArgumentException("Session parking introuvable");
        }

        ParkingSession session = sessionOpt.get();

        // 2. Vérifier que la session est en attente de paiement
        if (session.getStatus() != ParkingSessionStatus.PAYMENT_PENDING) {
            log.warn("⚠️ Session {} n'est pas en attente de paiement (statut: {})", 
                    sessionId, session.getStatus());
            throw new IllegalStateException("La session n'est pas en attente de paiement");
        }

        // 3. Vérifier qu'un montant est défini
        if (session.getAmount() == null || session.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            log.error("❌ Montant invalide pour session {}", sessionId);
            throw new IllegalStateException("Montant de paiement invalide");
        }

        // 4. Créer le paiement
        Payment payment = new Payment();
        payment.setUserId(userId != null ? userId : UUID.randomUUID()); // Utilisateur anonyme si non fourni
        payment.setAmount(session.getAmount());
        payment.setModePaiement(modePaiement);
        payment.setPaymentStatus(PaymentStatus.COMPLETED); // Simulation: toujours réussi

        payment = paymentRepository.save(payment);

        // 5. Mettre à jour la session
        session.setPayment(payment);
        session.setStatus(ParkingSessionStatus.PAID);
        sessionRepository.save(session);

        log.info("✅ Paiement {} effectué avec succès - Montant: {} FCFA", 
                payment.getId(), payment.getAmount());

        notificationService.notifyStatsUpdate();

        return payment;
    }

    /**
     * Simuler un paiement (version simplifiée pour tests)
     * Accepte toujours le paiement
     * 
     * @param sessionId ID de la session
     * @return true si paiement réussi
     */
    @Transactional
    public boolean simulatePayment(UUID sessionId) {
        try {
            // Utiliser Mobile Money par défaut pour la simulation
            processPayment(sessionId, ModePaiement.MOBILE_MONEY, null);
            return true;
        } catch (Exception e) {
            log.error("❌ Erreur simulation paiement: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Vérifier le statut de paiement d'une session
     * 
     * @param sessionId ID de la session
     * @return true si payé, false sinon
     */
    public boolean isSessionPaid(UUID sessionId) {
        Optional<ParkingSession> session = sessionRepository.findById(sessionId);
        return session.isPresent() && session.get().getStatus() == ParkingSessionStatus.PAID;
    }

    /**
     * Récupérer les détails d'un paiement
     * 
     * @param paymentId ID du paiement
     * @return Payment ou Optional.empty()
     */
    public Optional<Payment> getPaymentDetails(UUID paymentId) {
        return paymentRepository.findById(paymentId);
    }
}
