import api from './api';
import { Budget } from '../types';

class BudgetService {
  async getBudgets(): Promise<Budget[]> {
    const response = await api.get<{ success: boolean; data: { budgets: Budget[] } }>('/budgets');
    return response.data.data.budgets;
  }

  async createBudget(data: {
    amount: number;
    categoryId?: string | null;
    categoryName?: string | null;
    period: 'weekly' | 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
    description?: string | null;
    alertThreshold?: number;
  }): Promise<Budget> {
    const response = await api.post<{ success: boolean; data: { budget: Budget } }>('/budgets', data);
    return response.data.data.budget;
  }

  async updateBudget(id: string, data: Partial<{
    amount: number;
    categoryId?: string | null;
    categoryName?: string | null;
    period: 'weekly' | 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
    description?: string | null;
    alertThreshold?: number;
    isActive?: boolean;
  }>): Promise<Budget> {
    const response = await api.put<{ success: boolean; data: { budget: Budget } }>(`/budgets/${id}`, data);
    return response.data.data.budget;
  }

  async deleteBudget(id: string): Promise<void> {
    await api.delete(`/budgets/${id}`);
  }
}

const budgetService = new BudgetService();
export default budgetService;

