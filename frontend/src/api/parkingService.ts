import api from './axiosConfig';

// CORRECTION : Utilise les mêmes valeurs que ton enum Java
export type ParkingStatus = 'FREE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';
export type ParkingType = 'REGULAR' | 'VIP' | 'HANDICAPPED';

export interface Parking {
  code: string;  // Pas 'id' mais 'code' comme clé primaire
  status: ParkingStatus;
  pricePerHour: number;
  type?: ParkingType;
  zone?: string;  // Ton backend utilise 'zone', pas 'location'
}

export interface ParkingRequest {
  code: string;
  status: ParkingStatus;
  zone?: string;  // Change 'location' en 'zone'
  type?: ParkingType;
  pricePerHour?: number;
}

export const parkingService = {
  // Récupérer tous les parkings
  async getAllParkings(): Promise<Parking[]> {
    try {
      const response = await api.get('/parking');
      console.log('✅ Parkings chargés:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur chargement parkings:', error);
      throw error;
    }
  },

  // Récupérer un parking par CODE (pas ID)
  async getParkingByCode(code: string): Promise<Parking> {
    const response = await api.get(`/parking/${code}`);
    return response.data;
  },

  // Créer un parking
  async createParking(parking: ParkingRequest): Promise<Parking> {
    try {
      console.log('🔄 Envoi au backend:', parking);
      const response = await api.post('/parking', parking);
      console.log('✅ Parking créé:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur création parking:', error);
      if (error.response) {
        console.error('Détails erreur:', error.response.data);
        console.error('Status:', error.response.status);
      }
      throw error;
    }
  },

  // Mettre à jour le statut d'un parking
  async updateParkingStatus(code: string, status: ParkingStatus): Promise<Parking> {
    const response = await api.put(`/parking/${code}/status?status=${status}`);
    return response.data;
  },

  // Supprimer un parking
  async deleteParking(code: string): Promise<void> {
    await api.delete(`/parking/${code}`);
  },

  // Récupérer le statut d'un parking
  async getParkingStatus(code: string): Promise<ParkingStatus> {
    const response = await api.get(`/parking/${code}/status`);
    return response.data;
  },

  // Fonction de test
  async testConnection(): Promise<void> {
    console.log('🧪 Test connexion API Parking...');
    try {
      const parkings = await this.getAllParkings();
      console.log(`✅ Connecté! ${parkings.length} parking(s) trouvé(s)`);

      // Test création
      const testParking: ParkingRequest = {
        code: `TEST-${Date.now().toString().slice(-4)}`,
        status: 'FREE',
        type: 'REGULAR',
        zone: 'Zone Test',
        pricePerHour: 5.0
      };

      console.log('Test création:', testParking);
      const created = await this.createParking(testParking);
      console.log('✅ Test réussi:', created);

    } catch (error) {
      console.error('❌ Test échoué:', error);
    }
  }
};