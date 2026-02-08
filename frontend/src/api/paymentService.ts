import api from './axiosConfig';

export interface PaymentRequest {
    sessionId: string;
    modePaiement: 'MTN_MOMO' | 'ORANGE_MONEY' | 'MOBILE_MONEY' | 'CARD' | 'CASH';
    userId?: string;
}

export interface PaymentResponse {
    success: boolean;
    message: string;
    paymentId?: string;
    sessionId?: string;
    amount?: string;
    timestamp: string;
}

export const paymentService = {
    // Traiter un paiement
    processPayment: async (request: PaymentRequest): Promise<PaymentResponse> => {
        const response = await api.post('/payment/process', request);
        return response.data;
    },

    // Simuler un paiement rapide (mode test)
    simulatePayment: async (sessionId: string) => {
        const response = await api.post(`/payment/simulate/${sessionId}`);
        return response.data;
    },

    // Vérifier le statut de paiement d'une session
    checkStatus: async (sessionId: string) => {
        const response = await api.get(`/payment/status/${sessionId}`);
        return response.data;
    }
};
