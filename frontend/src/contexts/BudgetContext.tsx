import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import budgetService from '../services/budgetService';
import { Budget } from '../types';

interface BudgetContextType {
  budgets: Budget[];
  isLoading: boolean;
  error: string | null;
  loadBudgets: () => Promise<void>;
  createBudget: (data: {
    amount: number;
    categoryId?: string | null;
    categoryName?: string | null;
    period: 'weekly' | 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
    description?: string;
    alertThreshold?: number;
  }) => Promise<void>;
  updateBudget: (id: string, data: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getBudgetByCategory: (categoryId: string | null) => Budget | undefined;
  getGlobalBudget: () => Budget | undefined;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export const useBudgets = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudgets must be used within a BudgetProvider');
  }
  return context;
};

interface BudgetProviderProps {
  children: ReactNode;
}

export const BudgetProvider: React.FC<BudgetProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBudgets = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const data = await budgetService.getBudgets();
      setBudgets(data);
    } catch (err: any) {
      console.error('Erreur lors du chargement des budgets:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors du chargement des budgets');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const createBudget = async (data: {
    amount: number;
    categoryId?: string | null;
    categoryName?: string | null;
    period: 'weekly' | 'monthly' | 'yearly';
    startDate: string;
    endDate: string;
    description?: string;
    alertThreshold?: number;
  }) => {
    try {
      setError(null);
      const newBudget = await budgetService.createBudget(data);
      setBudgets(prev => [...prev, newBudget]);
    } catch (err: any) {
      console.error('Erreur lors de la création du budget:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors de la création du budget');
      throw err;
    }
  };

  const updateBudget = async (id: string, data: Partial<Budget>) => {
    try {
      setError(null);
      const updatedBudget = await budgetService.updateBudget(id, data);
      setBudgets(prev => prev.map(b => b.id === id ? updatedBudget : b));
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour du budget:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors de la mise à jour du budget');
      throw err;
    }
  };

  const deleteBudget = async (id: string) => {
    try {
      setError(null);
      await budgetService.deleteBudget(id);
      setBudgets(prev => prev.filter(b => b.id !== id));
    } catch (err: any) {
      console.error('Erreur lors de la suppression du budget:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors de la suppression du budget');
      throw err;
    }
  };

  const getBudgetByCategory = (categoryId: string | null): Budget | undefined => {
    return budgets.find(b => 
      b.isActive !== false &&
      String(b.categoryId) === String(categoryId) &&
      new Date(b.startDate) <= new Date() &&
      new Date(b.endDate) >= new Date()
    );
  };

  const getGlobalBudget = (): Budget | undefined => {
    return budgets.find(b => 
      b.isActive !== false &&
      b.isGlobal === true &&
      new Date(b.startDate) <= new Date() &&
      new Date(b.endDate) >= new Date()
    );
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadBudgets();
    }
  }, [isAuthenticated, loadBudgets]);

  return (
    <BudgetContext.Provider
      value={{
        budgets,
        isLoading,
        error,
        loadBudgets,
        createBudget,
        updateBudget,
        deleteBudget,
        getBudgetByCategory,
        getGlobalBudget
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

