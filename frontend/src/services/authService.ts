import api from './api';
import { User } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  country?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

class AuthService {
  private normalizeUser(user: any): User {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      whatsappNumber: user.whatsappNumber,
      country: user.country,
      createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
      updatedAt: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
    };
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<any>('/auth/login', credentials);
    // Gérer les deux formats de réponse possibles
    const responseData = response.data.data || response.data;
    if (responseData.token) {
      localStorage.setItem('auth_token', responseData.token);
    }
    return {
      token: responseData.token,
      user: this.normalizeUser(responseData.user),
    };
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<any>('/auth/register', data);
    // Gérer les deux formats de réponse possibles
    const responseData = response.data.data || response.data;
    if (responseData.token) {
      localStorage.setItem('auth_token', responseData.token);
    }
    return {
      token: responseData.token,
      user: this.normalizeUser(responseData.user),
    };
  }

  async logout(): Promise<void> {
    localStorage.removeItem('auth_token');
  }

  async getProfile(): Promise<User> {
    const response = await api.get<any>('/auth/profile');
    // Gérer les deux formats de réponse possibles
    const user = response.data.data?.user || response.data.user || response.data;
    return this.normalizeUser(user);
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await api.put<any>('/auth/profile', data);
    // Gérer les deux formats de réponse possibles
    const user = response.data.data?.user || response.data.user || response.data;
    return this.normalizeUser(user);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  }

  async requestPasswordReset(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post('/auth/reset-password', { token, password });
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

const authService = new AuthService();
export default authService;

