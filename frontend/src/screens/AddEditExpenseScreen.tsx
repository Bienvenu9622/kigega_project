import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../contexts/ExpenseContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { getCategoryIcon } from '../utils/icons';
import './AddEditExpenseScreen.css';

const AddEditExpenseScreen: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { expenses, addExpense, updateExpense, categories } = useExpenses();
  const { currency } = useCurrency();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    customCategory: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isEdit) {
      const expense = expenses.find((e) => e.id === id);
      if (expense) {
        // Vérifier si la catégorie existe dans la liste des catégories
        const categoryExists = categories.some(cat => cat.name === expense.category);
        setFormData({
          amount: expense.amount.toString(),
          category: categoryExists ? expense.category : 'Autre',
          customCategory: categoryExists ? '' : expense.category,
          description: expense.description || '',
          date: expense.date.split('T')[0],
        });
      }
    }
  }, [isAuthenticated, navigate, isEdit, id, expenses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.amount || !formData.category || !formData.date) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Si "Autre" est sélectionné, vérifier que la catégorie personnalisée est remplie
    if (formData.category === 'Autre' && !formData.customCategory.trim()) {
      setError('Veuillez saisir le nom de votre catégorie personnalisée');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Le montant doit être un nombre positif');
      return;
    }

    // Utiliser la catégorie personnalisée si "Autre" est sélectionné, sinon utiliser la catégorie sélectionnée
    const finalCategory = formData.category === 'Autre' 
      ? formData.customCategory.trim() 
      : formData.category;

    // Formater la date correctement (YYYY-MM-DD)
    const dateValue = formData.date.includes('T') 
      ? formData.date.split('T')[0] 
      : formData.date;

    const expenseData = {
      amount,
      category: finalCategory,
      description: formData.description || undefined,
      date: dateValue,
    };

    const result = isEdit
      ? await updateExpense(id!, expenseData)
      : await addExpense(expenseData);

    if (result.success) {
      navigate('/expenses');
    } else {
      setError(result.error || 'Erreur lors de la sauvegarde');
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="add-edit-expense-screen">
      <header className="expense-form-header">
        <button
          className="back-button"
          onClick={() => navigate('/expenses')}
        >
          ← Retour
        </button>
        <h1 className="expense-form-title">
          {isEdit ? 'Modifier la dépense' : 'Nouvelle dépense'}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="expense-form">
        {error && <div className="form-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="amount">Montant ({currency.symbol}) *</label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="0.00"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Catégorie *</label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({ 
              ...formData, 
              category: e.target.value,
              customCategory: e.target.value !== 'Autre' ? '' : formData.customCategory
            })}
            required
          >
            <option value="">Sélectionnez une catégorie</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          {formData.category === 'Autre' && (
            <div className="custom-category-input">
              <input
                type="text"
                value={formData.customCategory}
                onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                placeholder="Entrez le nom de votre catégorie personnalisée"
                required={formData.category === 'Autre'}
                maxLength={50}
              />
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="date">Date *</label>
          <input
            id="date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description optionnelle"
            rows={4}
          />
        </div>

        <button type="submit" className="submit-button">
          {isEdit ? 'Enregistrer' : 'Ajouter'}
        </button>
      </form>
    </div>
  );
};

export default AddEditExpenseScreen;

