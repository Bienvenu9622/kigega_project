import api from './api';
import { Expense, Budget, Category, getDefaultCategories } from '../types';

class ExpenseService {
  private categories: Category[] = getDefaultCategories();

  getCategories(): Category[] {
    return this.categories;
  }

  async getExpenses(): Promise<Expense[]> {
    const response = await api.get<any>('/expenses');
    // Gérer les différents formats de réponse possibles
    if (response.data.data?.expenses) {
      return response.data.data.expenses;
    }
    if (response.data.expenses) {
      return response.data.expenses;
    }
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  }

  async addExpense(data: {
    amount: number;
    category: string;
    description?: string;
    date: string;
  }): Promise<Expense> {
    const response = await api.post<any>('/expenses', data);
    // Gérer les différents formats de réponse possibles
    return response.data.expense || response.data.data?.expense || response.data.data || response.data;
  }

  async updateExpense(
    expenseId: string,
    data: {
      amount?: number;
      category?: string;
      description?: string;
      date?: string;
    }
  ): Promise<Expense> {
    const response = await api.put<any>(`/expenses/${expenseId}`, data);
    // Gérer les différents formats de réponse possibles
    return response.data.expense || response.data.data?.expense || response.data.data || response.data;
  }

  async deleteExpense(expenseId: string): Promise<void> {
    console.log('[ExpenseService] Suppression de la dépense:', expenseId);
    const response = await api.delete(`/expenses/${expenseId}`);
    console.log('[ExpenseService] Réponse de suppression:', response.data);
    return response.data;
  }

  async getBudgets(): Promise<Budget[]> {
    const response = await api.get<any>('/budgets');
    // Gérer les différents formats de réponse possibles
    if (response.data.data?.budgets) {
      return response.data.data.budgets;
    }
    if (response.data.budgets) {
      return response.data.budgets;
    }
    if (Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  }

  async saveBudget(data: {
    amount: number;
    categoryId?: string | null;
    period: 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
  }): Promise<Budget> {
    const response = await api.post<{ budget: Budget }>('/budgets', data);
    return response.data.budget;
  }

  getExpensesByCategory(expenses: Expense[]): Record<string, number> {
    const categoryTotals: Record<string, number> = {};
    expenses.forEach((expense) => {
      categoryTotals[expense.category] =
        (categoryTotals[expense.category] || 0) + expense.amount;
    });
    return categoryTotals;
  }

  getExpensesForPeriod(
    expenses: Expense[],
    start: Date,
    end: Date
  ): Expense[] {
    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= start && expenseDate <= end;
    });
  }

  getTotalExpensesForPeriod(
    expenses: Expense[],
    start: Date,
    end: Date
  ): number {
    const periodExpenses = this.getExpensesForPeriod(expenses, start, end);
    return periodExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  getRemainingBudget(
    budgets: Budget[],
    expenses: Expense[],
    categoryId?: string | null
  ): number {
    const budget = budgets.find((b) => b.categoryId === categoryId);
    if (!budget || budget.amount === 0) return 0;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const spent = this.getTotalExpensesForPeriod(expenses, startOfMonth, endOfMonth);
    return budget.amount - spent;
  }
}

const expenseService = new ExpenseService();
export default expenseService;

