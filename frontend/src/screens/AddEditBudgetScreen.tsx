import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useBudgets } from '../contexts/BudgetContext';
import { useExpenses } from '../contexts/ExpenseContext';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import './AddEditBudgetScreen.css';

const AddEditBudgetScreen: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { budgets, createBudget, updateBudget } = useBudgets();
  const { categories } = useExpenses();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    amount: '',
    categoryId: '',
    period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
    startDate: '',
    endDate: '',
    description: '',
    alertThreshold: 80,
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isEdit && id) {
      const budget = budgets.find((b) => b.id === id);
      if (budget) {
        setFormData({
          amount: budget.amount.toString(),
          categoryId: budget.categoryId || '',
          period: budget.period,
          startDate: budget.startDate.split('T')[0],
          endDate: budget.endDate.split('T')[0],
          description: budget.description || '',
          alertThreshold: budget.alertThreshold || 80,
        });
      }
    } else {
      // Définir les dates par défaut pour un nouveau budget mensuel
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      
      setFormData({
        ...formData,
        startDate: startOfMonth.toISOString().split('T')[0],
        endDate: endOfMonth.toISOString().split('T')[0],
      });
    }
  }, [isAuthenticated, navigate, isEdit, id, budgets]);

  const handlePeriodChange = (period: 'weekly' | 'monthly' | 'yearly') => {
    const today = new Date();
    let startDate: Date;
    let endDate: Date;

    if (period === 'weekly') {
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Lundi
      startDate = new Date(today.setDate(diff));
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 6); // Dimanche
    } else if (period === 'monthly') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else {
      startDate = new Date(today.getFullYear(), 0, 1);
      endDate = new Date(today.getFullYear(), 11, 31);
    }

    setFormData({
      ...formData,
      period,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.amount || !formData.startDate || !formData.endDate) {
      setError('Veuillez remplir tous les champs obligatoires');
      setIsSubmitting(false);
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Le montant doit être un nombre positif');
      setIsSubmitting(false);
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('La date de début doit être antérieure à la date de fin');
      setIsSubmitting(false);
      return;
    }

    try {
      const budgetData = {
        amount,
        categoryId: formData.categoryId || null,
        categoryName: formData.categoryId
          ? categories.find((c) => c.id === formData.categoryId)?.name || null
          : null,
        period: formData.period,
        startDate: formData.startDate,
        endDate: formData.endDate,
        description: formData.description || undefined,
        alertThreshold: formData.alertThreshold,
      };

      if (isEdit && id) {
        await updateBudget(id, budgetData);
      } else {
        await createBudget(budgetData);
      }

      navigate('/budgets');
    } catch (err: any) {
      console.error('Erreur lors de la sauvegarde du budget:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors de la sauvegarde du budget');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="add-edit-budget-screen">
        <header className="budget-form-header">
          <button
            className="back-button"
            onClick={() => navigate('/budgets')}
          >
            {React.createElement(Icons.ChevronRight as React.ComponentType<any>, { 
              style: { transform: 'rotate(180deg)' } 
            })}
            Retour
          </button>
          <h1 className="budget-form-title">
            {isEdit ? 'Modifier le budget' : 'Nouveau budget'}
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="budget-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="amount">Montant (€) *</label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="period">Période *</label>
            <select
              id="period"
              value={formData.period}
              onChange={(e) => handlePeriodChange(e.target.value as 'weekly' | 'monthly' | 'yearly')}
              required
            >
              <option value="weekly">Hebdomadaire</option>
              <option value="monthly">Mensuel</option>
              <option value="yearly">Annuel</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="categoryId">Catégorie (optionnel)</label>
            <select
              id="categoryId"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            >
              <option value="">Budget global (toutes catégories)</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <small className="form-help">
              Laissez vide pour un budget global couvrant toutes les catégories
            </small>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Date de début *</label>
              <input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">Date de fin *</label>
              <input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="alertThreshold">
              Seuil d'alerte ({formData.alertThreshold}%)
            </label>
            <input
              id="alertThreshold"
              type="range"
              min="1"
              max="100"
              value={formData.alertThreshold}
              onChange={(e) => setFormData({ ...formData, alertThreshold: parseInt(e.target.value) })}
            />
            <small className="form-help">
              Vous recevrez une alerte lorsque {formData.alertThreshold}% du budget sera utilisé
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (optionnel)</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Notes sur ce budget..."
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/budgets')}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddEditBudgetScreen;

