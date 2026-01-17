import api from './axiosConfig';

export interface Car {
  id: string;
  modele: string;
  username: string;
}

export interface CarRequest {
  modele: string;
  userId: string;
}

export interface CarResponse {
  id: string;
  modele: string;
  username: string;
}

export const carService = {
  // Récupérer toutes les voitures
  async getAllCars(): Promise<CarResponse[]> {
    try {
      const response = await api.get('/cars');
      console.log('✅ Voitures chargées:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur chargement voitures:', error);
      throw error;
    }
  },

  // Récupérer une voiture par ID
  async getCarById(id: string): Promise<CarResponse> {
    const response = await api.get(`/cars/${id}`);
    return response.data;
  },

  // Créer une voiture
  async createCar(car: CarRequest): Promise<CarResponse> {
    try {
      console.log('🔄 Envoi création voiture:', car);
      const response = await api.post('/cars', car);
      console.log('✅ Voiture créée:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur création voiture:', error);
      if (error.response) {
        console.error('Détails erreur:', error.response.data);
      }
      throw error;
    }
  },

  // Mettre à jour une voiture
  async updateCar(id: string, car: CarRequest): Promise<CarResponse> {
    const response = await api.put(`/cars/${id}`, car);
    return response.data;
  },

  // Supprimer une voiture
  async deleteCar(id: string): Promise<void> {
    await api.delete(`/cars/${id}`);
  },

  // Test de connexion
  async testConnection(): Promise<void> {
    console.log('🧪 Test connexion API Cars...');
    try {
      const cars = await this.getAllCars();
      console.log(`✅ Connecté! ${cars.length} voiture(s) trouvée(s)`);
    } catch (error) {
      console.error('❌ Test échoué:', error);
    }
  }
};