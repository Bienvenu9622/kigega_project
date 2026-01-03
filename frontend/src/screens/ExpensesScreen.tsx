import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../contexts/ExpenseContext';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import ExpenseCard from '../components/ExpenseCard';
import './ExpensesScreen.css';

const ExpensesScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { expenses, loadExpenses, deleteExpense, isLoading, error } = useExpenses();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    loadExpenses();
  }, [isAuthenticated, navigate, loadExpenses]);

  const handleDelete = async (expenseId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette dépense ?')) {
      console.log('[DELETE] Confirmation reçue, suppression de:', expenseId);
      const success = await deleteExpense(expenseId);
      if (!success) {
        const errorDetails = error || 'Erreur inconnue';
        alert(`Erreur lors de la suppression: ${errorDetails}\n\nVérifiez la console (F12) pour plus de détails.`);
      } else {
        console.log('[DELETE] Suppression réussie!');
      }
    }
  };

  const handleEdit = (expenseId: string) => {
    navigate(`/expenses/edit/${expenseId}`);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="expenses-screen">
        <header className="expenses-header">
          <h1 className="expenses-title">Mes dépenses</h1>
          <button
            className="add-expense-fab"
            onClick={() => navigate('/expenses/add')}
            aria-label="Ajouter une dépense"
          >
            +
          </button>
        </header>

        <div className="expenses-content">
          {isLoading ? (
            <div className="loading">Chargement...</div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                {React.createElement(Icons.Receipt as React.ComponentType<any>, { style: { fontSize: '64px', color: '#757575' } })}
              </div>
              <p className="empty-text">Aucune dépense enregistrée</p>
              <p className="empty-subtext">
                Appuyez sur + pour ajouter votre première dépense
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
              {expenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onEdit={() => handleEdit(expense.id)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ExpensesScreen;

