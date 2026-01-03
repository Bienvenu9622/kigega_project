import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import adminService, { AdminUser, AdminStats, AdminExpense } from '../services/adminService';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import './AdminScreen.css';

const AdminScreen: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [expenses, setExpenses] = useState<AdminExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'stats' | 'expenses'>('stats');

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadData();
    }
  }, [isAuthenticated, user]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (activeTab === 'users') {
        const usersData = await adminService.getUsers();
        setUsers(usersData.users);
      } else if (activeTab === 'stats') {
        const statsData = await adminService.getStats();
        setStats(statsData);
      } else if (activeTab === 'expenses') {
        const expensesData = await adminService.getExpenses({ limit: 50 });
        setExpenses(expensesData.expenses);
      }
    } catch (err: any) {
      console.error('Erreur lors du chargement des données:', err);
      setError(err.response?.data?.error?.message || 'Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadData();
    }
  }, [activeTab]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isAuthenticated) {
    return null;
  }

  if (user?.role !== 'admin') {
    return (
      <Layout>
        <div className="admin-screen">
          <div className="admin-error">
            <div className="error-icon">
              {React.createElement(Icons.AlertCircle as React.ComponentType<any>, { style: { fontSize: '64px', color: '#ff4444' } })}
            </div>
            <h2>Accès refusé</h2>
            <p>Vous n'avez pas les permissions nécessaires pour accéder à cette section.</p>
            <p className="error-subtitle">Cette section est réservée aux administrateurs.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="admin-screen">
        <div className="admin-header">
          <h1>Panneau d'Administration</h1>
          <p className="admin-subtitle">Gestion des utilisateurs et statistiques</p>
        </div>

        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            {React.createElement(Icons.BarChart as React.ComponentType<any>, { className: 'tab-icon' })}
            Statistiques
          </button>
          <button
            className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            {React.createElement(Icons.Users as React.ComponentType<any>, { className: 'tab-icon' })}
            Utilisateurs ({users.length || stats?.totalUsers || 0})
          </button>
          <button
            className={`admin-tab ${activeTab === 'expenses' ? 'active' : ''}`}
            onClick={() => setActiveTab('expenses')}
          >
            {React.createElement(Icons.Receipt as React.ComponentType<any>, { className: 'tab-icon' })}
            Dépenses ({expenses.length || stats?.totalExpenses || 0})
          </button>
        </div>

        {error && (
          <div className="admin-error-message">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="admin-loading">
            Chargement des données...
          </div>
        ) : (
          <>
            {activeTab === 'stats' && stats && (
              <div className="admin-stats">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon users">
                      {React.createElement(Icons.Users as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.totalUsers}</h3>
                      <p>Utilisateurs totaux</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon active">
                      {React.createElement(Icons.Users as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.activeUsers}</h3>
                      <p>Utilisateurs actifs</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon admin">
                      {React.createElement(Icons.Settings as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.adminUsers}</h3>
                      <p>Administrateurs</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon expenses">
                      {React.createElement(Icons.Receipt as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.totalExpenses}</h3>
                      <p>Dépenses totales</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon users-expenses">
                      {React.createElement(Icons.Wallet as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.usersWithExpenses}</h3>
                      <p>Utilisateurs avec dépenses</p>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon regular">
                      {React.createElement(Icons.Users as React.ComponentType<any>, { className: 'icon' })}
                    </div>
                    <div className="stat-content">
                      <h3>{stats.regularUsers}</h3>
                      <p>Utilisateurs réguliers</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="admin-users">
                <div className="users-header">
                  <h2>Liste des Utilisateurs</h2>
                  <span className="users-count">{users.length} utilisateur(s)</span>
                </div>
                <div className="users-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Email</th>
                        <th>Nom</th>
                        <th>Téléphone</th>
                        <th>Rôle</th>
                        <th>Inscription</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.email}</td>
                          <td>{user.firstName} {user.lastName}</td>
                          <td>{user.phoneNumber || '-'}</td>
                          <td>
                            <span className={`role-badge ${user.role}`}>
                              {user.role === 'admin' ? 'Admin' : 'Utilisateur'}
                            </span>
                          </td>
                          <td>{formatDate(user.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'expenses' && (
              <div className="admin-expenses">
                <div className="expenses-header">
                  <h2>Toutes les Dépenses</h2>
                  <span className="expenses-count">{expenses.length} dépense(s)</span>
                </div>
                <div className="expenses-list">
                  {expenses.map((expense) => (
                    <div key={expense.id} className="expense-item">
                      <div className="expense-user">
                        <strong>{expense.user?.firstName} {expense.user?.lastName}</strong>
                        <span className="user-email">{expense.user?.email}</span>
                      </div>
                      <div className="expense-details">
                        <div className="expense-category">{expense.category}</div>
                        <div className="expense-amount">{expense.amount.toFixed(2)}€</div>
                      </div>
                      {expense.description && (
                        <div className="expense-description">{expense.description}</div>
                      )}
                      <div className="expense-date">{formatDate(expense.date)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default AdminScreen;

