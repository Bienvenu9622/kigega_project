import React from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { useCurrency } from '../contexts/CurrencyContext';
import './BudgetProgressCard.css';

const BudgetProgressCard: React.FC = () => {
  const { budgets, getRemainingBudget } = useExpenses();
  const { formatAmount } = useCurrency();

  const globalBudget = budgets.find((b) => !b.categoryId);
  const remaining = getRemainingBudget(null);

  if (!globalBudget || globalBudget.amount === 0) {
    return (
      <div className="budget-progress-card">
        <h3 className="budget-card-title">Budget mensuel</h3>
        <p className="budget-card-empty">Aucun budget défini</p>
      </div>
    );
  }

  const spent = globalBudget.amount - remaining;
  const percentage = (spent / globalBudget.amount) * 100;
  const isOverBudget = remaining < 0;

  return (
    <div className="budget-progress-card">
      <div className="budget-card-header">
        <h3 className="budget-card-title">Budget mensuel</h3>
        <span className={`budget-card-remaining ${isOverBudget ? 'over-budget' : ''}`}>
          {remaining >= 0 ? `${formatAmount(remaining)} restants` : `${formatAmount(Math.abs(remaining))} dépassés`}
        </span>
      </div>
      <div className="budget-progress-bar-container">
        <div
          className={`budget-progress-bar ${isOverBudget ? 'over-budget' : ''}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="budget-card-stats">
        <span className="budget-stat">
          Dépensé: <strong>{formatAmount(spent)}</strong>
        </span>
        <span className="budget-stat">
          Budget: <strong>{formatAmount(globalBudget.amount)}</strong>
        </span>
      </div>
    </div>
  );
};

export default BudgetProgressCard;

