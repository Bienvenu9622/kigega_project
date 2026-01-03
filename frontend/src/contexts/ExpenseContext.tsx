import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Expense, Budget, Category } from '../types';
import expenseService from '../services/expenseService';

interface ExpenseContextType {
  expenses: Expense[];
  budgets: Budget[];
  categories: Category[];
  isLoading: boolean;
  isLoadingExpenses: boolean;
  isLoadingBudgets: boolean;
  error: string | null;
  loadExpenses: () => Promise<void>;
  loadBudgets: () => Promise<void>;
  addExpense: (data: {
    amount: number;
    category: string;
    description?: string;
    date: string;
  }) => Promise<{ success: boolean; error?: string }>;
  updateExpense: (
    expenseId: string,
    data: {
      amount?: number;
      category?: string;
      description?: string;
      date?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  deleteExpense: (expenseId: string) => Promise<boolean>;
  saveBudget: (data: {
    amount: number;
    categoryId?: string | null;
    period: 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
  }) => Promise<boolean>;
  getExpensesByCategory: () => Record<string, number>;
  getTotalExpensesForPeriod: (start: Date, end: Date) => number;
  getRemainingBudget: (categoryId?: string | null) => number;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};

interface ExpenseProviderProps {
  children: ReactNode;
}

export const ExpenseProvider: React.FC<ExpenseProviderProps> = ({ children }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories] = useState<Category[]>(expenseService.getCategories());
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);
  const [isLoadingBudgets, setIsLoadingBudgets] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadExpenses = useCallback(async () => {
    setIsLoadingExpenses(true);
    setError(null);
    try {
      const data = await expenseService.getExpenses();
      setExpenses(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des dépenses');
    } finally {
      setIsLoadingExpenses(false);
    }
  }, []);

  const loadBudgets = useCallback(async () => {
    setIsLoadingBudgets(true);
    setError(null);
    try {
      const data = await expenseService.getBudgets();
      setBudgets(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des budgets');
    } finally {
      setIsLoadingBudgets(false);
    }
  }, []);

  const addExpense = useCallback(async (data: {
    amount: number;
    category: string;
    description?: string;
    date: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    setError(null);
    try {
      const newExpense = await expenseService.addExpense(data);
      // Vérifier que la réponse contient bien une dépense valide
      if (!newExpense || !newExpense.id) {
        const errorMsg = 'Réponse invalide du serveur';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
      setExpenses((prev) => [newExpense, ...prev]);
      return { success: true };
    } catch (err: any) {
      let errorMessage = 'Erreur lors de l\'ajout de la dépense';
      
      if (err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      console.error('Erreur lors de l\'ajout de la dépense:', err);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateExpense = useCallback(async (
    expenseId: string,
    data: {
      amount?: number;
      category?: string;
      description?: string;
      date?: string;
    }
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    setError(null);
    try {
      const updatedExpense = await expenseService.updateExpense(expenseId, data);
      if (!updatedExpense || !updatedExpense.id) {
        const errorMsg = 'Réponse invalide du serveur';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
      setExpenses((prev) =>
        prev.map((exp) => (exp.id === expenseId ? updatedExpense : exp))
      );
      return { success: true };
    } catch (err: any) {
      let errorMessage = 'Erreur lors de la mise à jour';
      
      if (err.response?.data?.error?.message) {
        errorMessage = err.response.data.error.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      console.error('Erreur lors de la mise à jour:', err);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteExpense = useCallback(async (expenseId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      console.log('[DELETE] ========================================');
      console.log('[DELETE] Tentative de suppression de la dépense:', expenseId);
      console.log('[DELETE] Token auth:', localStorage.getItem('auth_token') ? 'Présent' : 'Manquant');
      console.log('[DELETE] Liste actuelle des dépenses:', expenses.map(e => ({ id: e.id, category: e.category, amount: e.amount })));
      
      const result = await expenseService.deleteExpense(expenseId);
      
      console.log('[DELETE] Suppression réussie, rechargement des dépenses...');
      // Recharger les dépenses pour s'assurer que la liste est à jour
      await loadExpenses();
      console.log('[DELETE] Dépenses rechargées avec succès');
      console.log('[DELETE] ========================================');
      return true;
    } catch (err: any) {
      console.error('[DELETE] ========================================');
      console.error('[DELETE] ERREUR LORS DE LA SUPPRESSION');
      console.error('[DELETE] Expense ID:', expenseId);
      console.error('[DELETE] Status:', err.response?.status);
      console.error('[DELETE] Status Text:', err.response?.statusText);
      console.error('[DELETE] Error Message:', err.message);
      console.error('[DELETE] Response Data:', JSON.stringify(err.response?.data, null, 2));
      console.error('[DELETE] Request Config:', {
        url: err.config?.url,
        method: err.config?.method,
        headers: err.config?.headers
      });
      console.error('[DELETE] ========================================');
      
      const errorMessage = err.response?.data?.error?.message || 
                          err.response?.data?.error?.details ||
                          err.response?.data?.message || 
                          err.message || 
                          'Erreur lors de la suppression';
      
      setError(errorMessage);
      
      // Afficher une alerte avec plus de détails
      const details = err.response?.data?.error?.details || err.response?.data?.message || err.message;
      console.error('[DELETE] Message d\'erreur:', errorMessage);
      console.error('[DELETE] Détails:', details);
      
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadExpenses]);

  const saveBudget = useCallback(async (data: {
    amount: number;
    categoryId?: string | null;
    period: 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
  }): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await expenseService.saveBudget(data);
      await loadBudgets();
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde du budget');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadBudgets]);

  const getExpensesByCategory = (): Record<string, number> => {
    return expenseService.getExpensesByCategory(expenses);
  };

  const getTotalExpensesForPeriod = (start: Date, end: Date): number => {
    return expenseService.getTotalExpensesForPeriod(expenses, start, end);
  };

  const getRemainingBudget = (categoryId?: string | null): number => {
    return expenseService.getRemainingBudget(budgets, expenses, categoryId);
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        budgets,
        categories,
        isLoading,
        isLoadingExpenses,
        isLoadingBudgets,
        error,
        loadExpenses,
        loadBudgets,
        addExpense,
        updateExpense,
        deleteExpense,
        saveBudget,
        getExpensesByCategory,
        getTotalExpensesForPeriod,
        getRemainingBudget,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

