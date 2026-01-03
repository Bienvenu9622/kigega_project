import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useBudgets } from '../contexts/BudgetContext';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import './BudgetsScreen.css';

const BudgetsScreen: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { budgets, isLoading, error, loadBudgets, deleteBudget } = useBudgets();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');

  useEffect(() => {
    if (isAuthenticated) {
      loadBudgets();
    }
  }, [isAuthenticated, loadBudgets]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce budget ?')) {
      try {
        await deleteBudget(id);
      } catch (err) {
        console.error('Erreur lors de la suppression:', err);
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getPeriodLabel = (period: string) => {
    const labels: Record<string, string> = {
      weekly: 'Hebdomadaire',
      monthly: 'Mensuel',
      yearly: 'Annuel'
    };
    return labels[period] || period;
  };

  const filteredBudgets = budgets.filter(budget => {
    if (filter === 'active') {
      const today = new Date();
      return new Date(budget.startDate) <= today && new Date(budget.endDate) >= today && budget.isActive !== false;
    }
    if (filter === 'expired') {
      const today = new Date();
      return new Date(budget.endDate) < today;
    }
    return true;
  });

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="budgets-screen">
        <div className="budgets-header">
          <h1>Mes Budgets</h1>
          <button className="add-budget-btn" onClick={() => navigate('/budgets/add')}>
            {React.createElement(Icons.Money as React.ComponentType<any>, { className: 'add-icon' })}
            Nouveau Budget
          </button>
        </div>

        {error && (
          <div className="budgets-error">
            {error}
          </div>
        )}

        <div className="budgets-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Tous
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Actifs
          </button>
          <button
            className={`filter-btn ${filter === 'expired' ? 'active' : ''}`}
            onClick={() => setFilter('expired')}
          >
            Expirés
          </button>
        </div>

        {isLoading ? (
          <div className="budgets-loading">Chargement des budgets...</div>
        ) : filteredBudgets.length === 0 ? (
          <div className="budgets-empty">
            <div className="empty-icon">
              {React.createElement(Icons.Money as React.ComponentType<any>, { style: { fontSize: '64px', color: '#ccc' } })}
            </div>
            <p className="empty-text">Aucun budget défini</p>
            <p className="empty-subtext">Créez votre premier budget pour commencer à suivre vos dépenses</p>
            <button className="empty-action-btn" onClick={() => navigate('/budgets/add')}>
              Créer un budget
            </button>
          </div>
        ) : (
          <div className="budgets-list">
            {filteredBudgets.map((budget) => {
              const spent = budget.spentAmount || 0;
              const remaining = budget.remainingAmount || (budget.amount - spent);
              const percentage = budget.percentageUsed || (budget.amount > 0 ? (spent / budget.amount) * 100 : 0);
              const isOver = remaining < 0;

              return (
                <div key={budget.id} className={`budget-card ${isOver ? 'over-budget' : ''}`}>
                  <div className="budget-card-header">
                    <div className="budget-card-title-section">
                      <h3 className="budget-card-title">
                        {budget.isGlobal ? 'Budget Global' : budget.categoryName || 'Budget Catégorie'}
                      </h3>
                      <span className="budget-card-period">{getPeriodLabel(budget.period)}</span>
                    </div>
                    <div className="budget-card-actions">
                      <button
                        className="edit-btn"
                        onClick={() => navigate(`/budgets/edit/${budget.id}`)}
                        title="Modifier"
                      >
                        {React.createElement(Icons.Edit as React.ComponentType<any>)}
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(budget.id)}
                        title="Supprimer"
                      >
                        {React.createElement(Icons.Delete as React.ComponentType<any>)}
                      </button>
                    </div>
                  </div>

                  <div className="budget-card-content">
                    <div className="budget-amounts">
                      <div className="budget-amount-item">
                        <span className="budget-amount-label">Budget</span>
                        <span className="budget-amount-value">{formatAmount(budget.amount)}</span>
                      </div>
                      <div className="budget-amount-item">
                        <span className="budget-amount-label">Dépensé</span>
                        <span className="budget-amount-value spent">{formatAmount(spent)}</span>
                      </div>
                      <div className="budget-amount-item">
                        <span className="budget-amount-label">{isOver ? 'Dépassé' : 'Restant'}</span>
                        <span className={`budget-amount-value ${isOver ? 'over' : 'remaining'}`}>
                          {formatAmount(Math.abs(remaining))}
                        </span>
                      </div>
                    </div>

                    <div className="budget-progress">
                      <div className="budget-progress-bar-container">
                        <div
                          className={`budget-progress-bar ${isOver ? 'over-budget' : ''}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                      <span className="budget-percentage">{percentage.toFixed(0)}%</span>
                    </div>

                    <div className="budget-dates">
                      <span className="budget-date">
                        {React.createElement(Icons.Calendar as React.ComponentType<any>, { className: 'date-icon' })}
                        Du {formatDate(budget.startDate)} au {formatDate(budget.endDate)}
                      </span>
                    </div>

                    {budget.description && (
                      <div className="budget-description">
                        {budget.description}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default BudgetsScreen;

