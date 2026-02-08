import api from './axiosConfig';

export interface User {
  id?: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  password?: string;
  role: string;
  registered?: string; // Date d'inscription
  status?: string; // "active", "blocked", etc.
}

export interface UserResponse {
  id: string;
  username: string;
  cars: Array<{
    id: string;
    modele: string;
    username: string;
  }>;
}

export const userService = {
  // Récupérer tous les utilisateurs
  async getAllUsers(): Promise<User[]> {
    try {
      const response = await api.get('/users');
      console.log('✅ Utilisateurs chargés:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur chargement utilisateurs:', error);
      throw error;
    }
  },

  // Récupérer un utilisateur par ID
  async getUserById(id: string): Promise<User> {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Créer un utilisateur
  async createUser(user: Omit<User, 'id'>): Promise<User> {
    try {
      console.log('🔄 Envoi création utilisateur:', user);
      const response = await api.post('/users', user);
      console.log('✅ Utilisateur créé:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur création utilisateur:', error);
      if (error.response) {
        console.error('Détails erreur:', error.response.data);
      }
      throw error;
    }
  },

  // Mettre à jour un utilisateur
  async updateUser(id: string, user: Partial<User>): Promise<User> {
    const response = await api.put(`/users/${id}`, user);
    return response.data;
  },

  // Supprimer un utilisateur
  async deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  // Récupérer utilisateur avec ses voitures
  async getUserWithCars(id: string): Promise<UserResponse> {
    const response = await api.get(`/users/${id}/cars`);
    return response.data;
  },

  // Bloquer/Débloquer un utilisateur
  async toggleUserStatus(id: string): Promise<User> {
    // Cette méthode dépend de ton backend
    // Pour l'instant, simulation
    const user = await this.getUserById(id);
    const newStatus = user.status === 'active' ? 'blocked' : 'active';
    return this.updateUser(id, { ...user, status: newStatus });
  },

  // Changer le rôle d'un utilisateur
  async changeUserRole(id: string, role: string): Promise<User> {
    const user = await this.getUserById(id);
    return this.updateUser(id, { ...user, role });
  },

  // Rechercher des utilisateurs
  async searchUsers(query: string): Promise<User[]> {
    const users = await this.getAllUsers();
    return users.filter(user =>
      user.fullName.toLowerCase().includes(query.toLowerCase()) ||
      user.email.toLowerCase().includes(query.toLowerCase())
    );
  },

  // Test de connexion
  async testConnection(): Promise<void> {
    console.log('🧪 Test connexion API Users...');
    try {
      const users = await this.getAllUsers();
      console.log(`✅ Connecté! ${users.length} utilisateur(s) trouvé(s)`);
      console.log('Utilisateurs:', users);
    } catch (error) {
      console.error('❌ Test échoué:', error);
    }
  }
};