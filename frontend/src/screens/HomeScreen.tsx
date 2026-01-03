import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../contexts/ExpenseContext';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import QuickStatsCard from '../components/QuickStatsCard';
import BudgetProgressCard from '../components/BudgetProgressCard';
import ExpenseCard from '../components/ExpenseCard';
import './HomeScreen.css';

const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { expenses, loadExpenses, loadBudgets, isLoading, isLoadingExpenses } = useExpenses();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Charger les données en parallèle pour améliorer les performances
    Promise.all([loadExpenses(), loadBudgets()]).catch((err) => {
      console.error('Erreur lors du chargement des données:', err);
    });
  }, [isAuthenticated, navigate, loadExpenses, loadBudgets]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="home-screen">
        <header className="home-header">
          <h1 className="home-greeting">
            Bonjour {user?.firstName || 'Utilisateur'} !
          </h1>
          <p className="home-subtitle">Voici un résumé de vos finances</p>
        </header>

        <div className="home-content">
          <QuickStatsCard />
          <BudgetProgressCard />

          <div className="recent-expenses-section">
            <div className="section-header">
              <h2 className="section-title">Dépenses récentes</h2>
              <button
                className="see-all-button"
                onClick={() => navigate('/expenses')}
              >
                Voir tout
              </button>
            </div>

            {isLoadingExpenses ? (
              <div className="loading">Chargement...</div>
            ) : !expenses || expenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  {React.createElement(Icons.Wallet as React.ComponentType<any>, { style: { fontSize: '64px', color: '#757575' } })}
                </div>
                <p className="empty-text">Aucune dépense enregistrée</p>
                <p className="empty-subtext">
                  Commencez par ajouter votre première dépense
                </p>
                <button
                  className="add-first-button"
                  onClick={() => navigate('/expenses/add')}
                >
                  Ajouter une dépense
                </button>
              </div>
            ) : (
              <div className="expenses-list">
                {(expenses || [])
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((expense) => (
                    <ExpenseCard key={expense.id} expense={expense} />
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HomeScreen;
