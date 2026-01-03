import React from 'react';
import { Expense } from '../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useCurrency } from '../contexts/CurrencyContext';
import { getCategoryIcon, Icons } from '../utils/icons';
import './ExpenseCard.css';

interface ExpenseCardProps {
  expense: Expense;
  onEdit?: (expense: Expense) => void;
  onDelete?: (expenseId: string) => void;
}

const ExpenseCard: React.FC<ExpenseCardProps> = React.memo(({ expense, onEdit, onDelete }) => {
  const { formatAmount } = useCurrency();
  const categoryColors: Record<string, string> = {
    Alimentation: '#FF6B6B',
    Transport: '#4ECDC4',
    Logement: '#45B7D1',
    Loisirs: '#96CEB4',
    Études: '#FFEAA7',
    Shopping: '#DDA0DD',
    Communication: '#FF9800',
    'Se faire soigner': '#E91E63',
    Autre: '#95A5A6',
  };

  const color = categoryColors[expense.category] || '#95A5A6';
  const IconComponent = getCategoryIcon(expense.category);

  return (
    <div className="expense-card">
      <div className="expense-card-icon" style={{ backgroundColor: color + '20' }}>
        {React.createElement(IconComponent as React.ComponentType<any>, { style: { fontSize: '24px', color: color } })}
      </div>
      <div className="expense-card-content">
        <div className="expense-card-header">
          <h3 className="expense-card-category">{expense.category}</h3>
          <span className="expense-card-amount">
            {formatAmount(expense.amount)}
          </span>
        </div>
        {expense.description && (
          <p className="expense-card-description">{expense.description}</p>
        )}
        <p className="expense-card-date">
          {format(new Date(expense.date), 'dd MMMM yyyy', { locale: fr })}
        </p>
      </div>
      {(onEdit || onDelete) && (
        <div className="expense-card-actions">
          {onEdit && (
            <button
              className="expense-card-action-btn"
              onClick={() => onEdit(expense)}
              aria-label="Modifier"
            >
              {React.createElement(Icons.Edit as React.ComponentType<any>)}
            </button>
          )}
          {onDelete && (
            <button
              className="expense-card-action-btn"
              onClick={() => onDelete(expense.id)}
              aria-label="Supprimer"
            >
              {React.createElement(Icons.Delete as React.ComponentType<any>)}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

ExpenseCard.displayName = 'ExpenseCard';

export default ExpenseCard;

