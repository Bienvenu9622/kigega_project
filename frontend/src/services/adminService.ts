import api from './api';

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  country?: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  adminUsers: number;
  regularUsers: number;
  usersWithExpenses: number;
  totalExpenses: number;
  inactiveUsers: number;
}

export interface AdminExpense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

class AdminService {
  async getUsers(): Promise<{ users: AdminUser[]; total: number }> {
    const response = await api.get<{ success: boolean; data: { users: AdminUser[]; total: number } }>('/admin/users');
    return response.data.data;
  }

  async getStats(): Promise<AdminStats> {
    const response = await api.get<{ success: boolean; data: AdminStats }>('/admin/users/stats');
    return response.data.data;
  }

  async getExpenses(options?: { limit?: number; offset?: number }): Promise<{ expenses: AdminExpense[]; total: number; hasMore: boolean }> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.offset) params.append('offset', options.offset.toString());

    const response = await api.get<{ success: boolean; data: { expenses: AdminExpense[]; total: number; hasMore: boolean } }>(`/admin/expenses?${params.toString()}`);
    return response.data.data;
  }
}

const adminService = new AdminService();
export default adminService;

