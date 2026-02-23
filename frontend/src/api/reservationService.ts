import api from './axiosConfig';

export interface Reservation {
  id: string;
  userId: string;
  parkingCode: string;
  startTime: string;
  durationHours: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export const reservationService = {
  // Récupérer toutes les réservations (Admin)
  async getAllReservations() {
    const response = await api.get('/reservations');
    return response.data;
  },

  // Récupérer les réservations d'un utilisateur
  async getReservationsByUser(userId: string) {
    const response = await api.get(`/reservations/user/${userId}`);
    return response.data;
  },

  // Créer une réservation
  async createReservation(userId: string, parkingCode: string, durationHours: number, licensePlate: string, startTime?: string) {
    let url = `/reservations?userId=${userId}&parkingCode=${parkingCode}&durationHours=${durationHours}&licensePlate=${licensePlate}`;
    if (startTime) {
      url += `&startTime=${startTime}`;
    }
    const response = await api.post(url);
    return response.data;
  },

  // Mettre à jour la durée
  async updateDuration(id: string, newDurationHours: number) {
    const response = await api.put(`/reservations/${id}/duration?newDurationHours=${newDurationHours}`);
    return response.data;
  },

  // Supprimer une réservation
  async deleteReservation(id: string) {
    await api.delete(`/reservations/${id}`);
  }
};