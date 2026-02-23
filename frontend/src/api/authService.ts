import api from './axiosConfig';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: string;
}

export const authService = {
  async login(loginData: LoginData) {
    // Note: Tu dois créer un endpoint /api/auth/login dans Spring Boot
    // Pour l'instant, simulation
    const response = await api.post('/auth/login', loginData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async register(registerData: RegisterData) {
    const response = await api.post('/auth/register', registerData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated() {
    return localStorage.getItem('token') !== null;
  },

  getUserRole() {
    const user = this.getCurrentUser();
    return user?.role || null;
  },

  isAdmin() {
    const role = this.getUserRole();
    return role === 'ADMIN' || role === 'admin';
  },

  isClient() {
    const role = this.getUserRole();
    return role === 'USER' || role === 'user' || role === 'CLIENT' || role === 'client';
  }
};

