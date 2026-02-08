import api from './axiosConfig';

export interface DashboardStats {
    totalSpots: number;
    occupiedSpots: number;
    freeSpots: number;
    todayRevenue: number;
    recentActivities: {
        id: string;
        type: string;
        description: string;
        timeAgo: string;
        status: string;
    }[];
}

export const sessionService = {
    // Récupérer les stats globales
    getStats: async (): Promise<DashboardStats> => {
        const response = await api.get('/sessions/stats');
        return response.data;
    },

    // Récupérer les sessions actives
    getActiveSessions: async () => {
        const response = await api.get('/sessions/active');
        return response.data;
    }
};
