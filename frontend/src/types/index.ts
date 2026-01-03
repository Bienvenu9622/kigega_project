export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  country?: string;
  role?: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  amount: number;
  categoryId?: string | null;
  categoryName?: string | null;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  description?: string | null;
  alertThreshold?: number;
  isGlobal?: boolean;
  isActive?: boolean;
  spentAmount?: number;
  remainingAmount?: number;
  percentageUsed?: number;
  isOverBudget?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
  userId?: string | null;
}

export interface InternalMessage {
  id: string;
  userId: string;
  type: 'weekly_report' | 'daily_summary' | 'budget_alert' | 'system' | 'info';
  title: string;
  content: string;
  isRead: boolean;
  readAt: string | null;
  metadata?: {
    weeklyTotal?: number;
    startDate?: string;
    endDate?: string;
    expenseCount?: number;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

export const getDefaultCategories = (): Category[] => [
  {
    id: '1',
    name: 'Alimentation',
    icon: 'restaurant',
    color: '#FF6B6B',
    isDefault: true,
  },
  {
    id: '2',
    name: 'Transport',
    icon: 'car',
    color: '#4ECDC4',
    isDefault: true,
  },
  {
    id: '3',
    name: 'Logement',
    icon: 'home',
    color: '#45B7D1',
    isDefault: true,
  },
  {
    id: '4',
    name: 'Loisirs',
    icon: 'gamepad',
    color: '#96CEB4',
    isDefault: true,
  },
  {
    id: '5',
    name: 'Études',
    icon: 'school',
    color: '#FFEAA7',
    isDefault: true,
  },
  {
    id: '6',
    name: 'Shopping',
    icon: 'shopping',
    color: '#DDA0DD',
    isDefault: true,
  },
  {
    id: '7',
    name: 'Communication',
    icon: 'phone',
    color: '#FF9800',
    isDefault: true,
  },
  {
    id: '8',
    name: 'Se faire soigner',
    icon: 'hospital',
    color: '#E91E63',
    isDefault: true,
  },
  {
    id: '9',
    name: 'Autre',
    icon: 'category',
    color: '#95A5A6',
    isDefault: true,
  },
];
