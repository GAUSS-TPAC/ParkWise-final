import api from './axiosConfig';

export interface GateResponse {
    authorized: boolean;
    action: string;
    message: string;
    licensePlate?: string;
    confidence?: number;
    sessionId?: string;
    amountDue?: number;
    durationMinutes?: number;
    paymentStatus?: string;
    timestamp: string;
}

export interface ParkingSession {
    id: string;
    licensePlate: string;
    entryTime: string;
    exitTime?: string;
    amount?: number;
    status: 'ACTIVE' | 'PAYMENT_PENDING' | 'PAID' | 'EXITED';
    entryGateId: string;
    exitGateId?: string;
}

export const gateService = {
    // Simuler une entrée (utile pour le tableau de bord admin)
    processEntry: async (imageFile: File, gateId: string = 'GATE_ENTRY_1'): Promise<GateResponse> => {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('gateId', gateId);

        const response = await api.post('/gate/entry', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Simuler une sortie
    processExit: async (imageFile: File, gateId: string = 'GATE_EXIT_1'): Promise<GateResponse> => {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('gateId', gateId);

        const response = await api.post('/gate/exit', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Rechercher une session active par plaque
    getActiveSession: async (plate: string): Promise<ParkingSession> => {
        const response = await api.get(`/gate/entry/active/${plate}`);
        return response.data;
    },

    // Santé du service
    getHealth: async () => {
        const response = await api.get('/gate/health');
        return response.data;
    }
};
