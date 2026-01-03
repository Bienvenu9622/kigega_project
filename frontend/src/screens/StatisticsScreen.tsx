import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../contexts/ExpenseContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { Icons } from '../utils/icons';
import Layout from '../components/Layout';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line, AreaChart, Area } from 'recharts';
import { startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths, format, subDays, eachDayOfInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import './StatisticsScreen.css';

type PeriodType = '7days' | '30days' | 'month' | 'year';

const StatisticsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { expenses, budgets, loadExpenses, loadBudgets, getExpensesByCategory, getTotalExpensesForPeriod, getRemainingBudget } = useExpenses();
  const { formatAmount } = useCurrency();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month');

  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#95A5A6', '#F39C12'];

  const startOfDay = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const endOfDay = (date: Date) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  };

  // Calculer les dates selon la période sélectionnée
  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    switch (selectedPeriod) {
      case '7days':
        return {
          startDate: startOfDay(subDays(now, 6)),
          endDate: endOfDay(now)
        };
      case '30days':
        return {
          startDate: startOfDay(subDays(now, 29)),
          endDate: endOfDay(now)
        };
      case 'month':
        return {
          startDate: startOfMonth(now),
          endDate: endOfMonth(now)
        };
      case 'year':
        return {
          startDate: startOfYear(now),
          endDate: endOfYear(now)
        };
      default:
        return {
          startDate: startOfMonth(now),
          endDate: endOfMonth(now)
        };
    }
  }, [selectedPeriod]);

  // Filtrer les dépenses selon la période
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate >= startDate && expDate <= endDate;
    });
  }, [expenses, startDate, endDate]);

  // Statistiques générales
  const generalStats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const count = filteredExpenses.length;
    const average = count > 0 ? total / count : 0;
    const maxExpense = filteredExpenses.length > 0 
      ? filteredExpenses.reduce((max, exp) => exp.amount > max.amount ? exp : max, filteredExpenses[0])
      : null;
    
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const averagePerDay = daysDiff > 0 ? total / daysDiff : 0;

    return {
      total,
      count,
      average,
      maxExpense,
      averagePerDay
    };
  }, [filteredExpenses, startDate, endDate]);

  // Données par catégorie
  const categoryData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredExpenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses]);

  // Données pour les 7 derniers jours
  const last7DaysData = useMemo(() => {
  const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - i));
      const start = startOfDay(date);
      const end = endOfDay(date);
      return {
        date: format(date, 'EEE', { locale: fr }),
        fullDate: format(date, 'dd/MM'),
        amount: getTotalExpensesForPeriod(start, end),
      };
    });
  }, [getTotalExpensesForPeriod]);

  // Données pour les 6 derniers mois
  const last6MonthsData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const monthDate = subMonths(now, 5 - i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);
      return {
        month: format(monthDate, 'MMM', { locale: fr }),
        fullMonth: format(monthDate, 'MMMM yyyy', { locale: fr }),
        amount: getTotalExpensesForPeriod(monthStart, monthEnd),
      };
    });
  }, [getTotalExpensesForPeriod]);

  // Données pour la tendance mensuelle (tous les jours du mois)
  const monthlyTrendData = useMemo(() => {
    if (selectedPeriod !== 'month') return [];
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    return days.map(day => {
      const start = startOfDay(day);
      const end = endOfDay(day);
    return {
        date: format(day, 'dd'),
        dayName: format(day, 'EEE', { locale: fr }),
      amount: getTotalExpensesForPeriod(start, end),
    };
  });
  }, [selectedPeriod, startDate, endDate, getTotalExpensesForPeriod]);

  // Comparaison avec période précédente
  const previousPeriodComparison = useMemo(() => {
    const now = new Date();
    let prevStartDate: Date;
    let prevEndDate: Date;

    switch (selectedPeriod) {
      case '7days':
        prevStartDate = startOfDay(subDays(now, 13));
        prevEndDate = endOfDay(subDays(now, 7));
        break;
      case '30days':
        prevStartDate = startOfDay(subDays(now, 59));
        prevEndDate = endOfDay(subDays(now, 30));
        break;
      case 'month':
        const prevMonth = subMonths(now, 1);
        prevStartDate = startOfMonth(prevMonth);
        prevEndDate = endOfMonth(prevMonth);
        break;
      case 'year':
        const prevYear = new Date(now.getFullYear() - 1, 0, 1);
        prevStartDate = startOfYear(prevYear);
        prevEndDate = endOfYear(prevYear);
        break;
      default:
        return null;
    }

    const prevTotal = getTotalExpensesForPeriod(prevStartDate, prevEndDate);
    const currentTotal = generalStats.total;
    const difference = currentTotal - prevTotal;
    const percentageChange = prevTotal > 0 ? ((difference / prevTotal) * 100) : 0;

    return {
      previousTotal: prevTotal,
      currentTotal,
      difference,
      percentageChange,
      isIncrease: difference > 0
    };
  }, [selectedPeriod, startDate, endDate, generalStats.total, getTotalExpensesForPeriod]);

  // Top 5 des plus grandes dépenses
  const topExpenses = useMemo(() => {
    return [...filteredExpenses]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [filteredExpenses]);

  // Statistiques par jour de la semaine
  const weekdayStats = useMemo(() => {
    const weekdayTotals: Record<string, { total: number; count: number }> = {
      'Lun': { total: 0, count: 0 },
      'Mar': { total: 0, count: 0 },
      'Mer': { total: 0, count: 0 },
      'Jeu': { total: 0, count: 0 },
      'Ven': { total: 0, count: 0 },
      'Sam': { total: 0, count: 0 },
      'Dim': { total: 0, count: 0 }
    };

    filteredExpenses.forEach(exp => {
      const date = new Date(exp.date);
      const dayName = format(date, 'EEE', { locale: fr });
      if (weekdayTotals[dayName]) {
        weekdayTotals[dayName].total += exp.amount;
        weekdayTotals[dayName].count += 1;
      }
    });

    return Object.entries(weekdayTotals)
      .map(([name, data]) => ({
        name,
        total: data.total,
        count: data.count,
        average: data.count > 0 ? data.total / data.count : 0
      }))
      .filter(item => item.count > 0);
  }, [filteredExpenses]);

  // Budget vs dépenses
  const budgetComparison = useMemo(() => {
    const globalBudget = budgets.find(b => !b.categoryId);
    if (!globalBudget || globalBudget.amount === 0) return null;

    const spent = generalStats.total;
    const remaining = getRemainingBudget(null);
    const percentage = (spent / globalBudget.amount) * 100;
    const isOverBudget = remaining < 0;

    return {
      budget: globalBudget.amount,
      spent,
      remaining: Math.abs(remaining),
      percentage: Math.min(percentage, 100),
      isOverBudget
    };
  }, [budgets, generalStats.total, getRemainingBudget]);

  // Alertes et recommandations
  const alerts = useMemo(() => {
    const alertsList: Array<{ type: 'warning' | 'error' | 'info'; message: string }> = [];

    // Alerte budget
    if (budgetComparison) {
      if (budgetComparison.isOverBudget) {
        alertsList.push({
          type: 'error',
          message: `Vous avez dépassé votre budget de ${formatAmount(budgetComparison.remaining)}`
        });
      } else if (budgetComparison.percentage >= 80) {
        alertsList.push({
          type: 'warning',
          message: `Vous avez utilisé ${budgetComparison.percentage.toFixed(0)}% de votre budget`
        });
      }
    }

    // Alerte comparaison période
    if (previousPeriodComparison && previousPeriodComparison.percentageChange > 20) {
      alertsList.push({
        type: 'warning',
        message: `Vos dépenses ont augmenté de ${previousPeriodComparison.percentageChange.toFixed(0)}% par rapport à la période précédente`
      });
    }

    // Alerte catégorie dominante
    if (categoryData.length > 0) {
      const topCategory = categoryData[0];
      const topCategoryPercentage = (topCategory.value / generalStats.total) * 100;
      if (topCategoryPercentage > 50) {
        alertsList.push({
          type: 'info',
          message: `${topCategory.name} représente ${topCategoryPercentage.toFixed(0)}% de vos dépenses`
        });
      }
    }

    return alertsList;
  }, [budgetComparison, previousPeriodComparison, categoryData, generalStats.total, formatAmount]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    loadExpenses();
    loadBudgets();
  }, [isAuthenticated, navigate, loadExpenses, loadBudgets]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="statistics-screen">
        <header className="statistics-header">
          <h1 className="statistics-title">Statistiques</h1>
          <div className="period-filters">
            <button
              className={`period-filter ${selectedPeriod === '7days' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('7days')}
            >
              7 jours
            </button>
            <button
              className={`period-filter ${selectedPeriod === '30days' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('30days')}
            >
              30 jours
            </button>
            <button
              className={`period-filter ${selectedPeriod === 'month' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('month')}
            >
              Ce mois
            </button>
            <button
              className={`period-filter ${selectedPeriod === 'year' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('year')}
            >
              Cette année
            </button>
          </div>
        </header>

        <div className="statistics-content">
          {/* Alertes et recommandations */}
          {alerts.length > 0 && (
            <div className="alerts-section">
              {alerts.map((alert, index) => (
                <div key={index} className={`alert alert-${alert.type}`}>
                  {React.createElement(Icons.BarChart as React.ComponentType<any>)}
                  <span>{alert.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Comparaison avec période précédente */}
          {previousPeriodComparison && (
            <div className="statistics-section comparison-section">
              <h2 className="section-title">Comparaison avec période précédente</h2>
              <div className="comparison-grid">
                <div className="comparison-item">
                  <p className="comparison-label">Période précédente</p>
                  <p className="comparison-value">{formatAmount(previousPeriodComparison.previousTotal)}</p>
                </div>
                <div className="comparison-item">
                  <p className="comparison-label">Période actuelle</p>
                  <p className="comparison-value">{formatAmount(previousPeriodComparison.currentTotal)}</p>
                </div>
                <div className={`comparison-item ${previousPeriodComparison.isIncrease ? 'increase' : 'decrease'}`}>
                  <p className="comparison-label">Évolution</p>
                  <p className="comparison-value">
                    {previousPeriodComparison.isIncrease ? '+' : ''}
                    {formatAmount(previousPeriodComparison.difference)} ({previousPeriodComparison.percentageChange > 0 ? '+' : ''}{previousPeriodComparison.percentageChange.toFixed(1)}%)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Budget vs dépenses */}
          {budgetComparison && (
            <div className="statistics-section budget-section">
              <h2 className="section-title">Budget vs Dépenses</h2>
              <div className="budget-comparison">
                <div className="budget-stats">
                  <div className="budget-stat-item">
                    <span className="budget-stat-label">Budget</span>
                    <span className="budget-stat-value">{formatAmount(budgetComparison.budget)}</span>
                  </div>
                  <div className="budget-stat-item">
                    <span className="budget-stat-label">Dépensé</span>
                    <span className="budget-stat-value">{formatAmount(budgetComparison.spent)}</span>
                  </div>
                  <div className={`budget-stat-item ${budgetComparison.isOverBudget ? 'over' : 'remaining'}`}>
                    <span className="budget-stat-label">{budgetComparison.isOverBudget ? 'Dépassé' : 'Restant'}</span>
                    <span className="budget-stat-value">{formatAmount(budgetComparison.remaining)}</span>
                  </div>
                </div>
                <div className="budget-progress-wrapper">
                  <div className="budget-progress-bar-container">
                    <div
                      className={`budget-progress-bar ${budgetComparison.isOverBudget ? 'over-budget' : ''}`}
                      style={{ width: `${budgetComparison.percentage}%` }}
                    />
                  </div>
                  <span className="budget-percentage">{budgetComparison.percentage.toFixed(0)}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Cartes de statistiques générales */}
          <div className="stats-cards-grid">
            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: '#2e7d3220', color: '#2e7d32' }}>
                {React.createElement(Icons.Wallet as React.ComponentType<any>)}
              </div>
              <div className="stat-card-content">
                <p className="stat-card-label">Total dépensé</p>
                <p className="stat-card-value">{formatAmount(generalStats.total)}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: '#1976d220', color: '#1976d2' }}>
                {React.createElement(Icons.Receipt as React.ComponentType<any>)}
              </div>
              <div className="stat-card-content">
                <p className="stat-card-label">Nombre de dépenses</p>
                <p className="stat-card-value">{generalStats.count}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: '#f57c0020', color: '#f57c00' }}>
                {React.createElement(Icons.Money as React.ComponentType<any>)}
              </div>
              <div className="stat-card-content">
                <p className="stat-card-label">Moyenne par dépense</p>
                <p className="stat-card-value">{formatAmount(generalStats.average)}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: '#d32f2f20', color: '#d32f2f' }}>
                {React.createElement(Icons.Trending as React.ComponentType<any>)}
              </div>
              <div className="stat-card-content">
                <p className="stat-card-label">Moyenne par jour</p>
                <p className="stat-card-value">{formatAmount(generalStats.averagePerDay)}</p>
              </div>
            </div>
            {generalStats.maxExpense && (
              <div className="stat-card">
                <div className="stat-card-icon" style={{ backgroundColor: '#7b1fa220', color: '#7b1fa2' }}>
                  {React.createElement(Icons.BarChart as React.ComponentType<any>)}
                </div>
                <div className="stat-card-content">
                  <p className="stat-card-label">Plus grande dépense</p>
                  <p className="stat-card-value">{formatAmount(generalStats.maxExpense.amount)}</p>
                  <p className="stat-card-subtitle">{generalStats.maxExpense.category}</p>
                </div>
              </div>
            )}
          </div>

          {/* Graphique de tendance mensuelle */}
          {selectedPeriod === 'month' && monthlyTrendData.length > 0 && (
            <div className="statistics-section">
              <h2 className="section-title">Tendance quotidienne du mois</h2>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyTrendData}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2e7d32" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2e7d32" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => formatAmount(value)}
                      labelFormatter={(label, payload) => {
                        if (payload && payload[0]) {
                          const data = payload[0].payload;
                          return `${data.dayName} ${data.date}`;
                        }
                        return label;
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#2e7d32" 
                      fillOpacity={1} 
                      fill="url(#colorAmount)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Graphique des 7 derniers jours */}
          {selectedPeriod === '7days' && (
            <div className="statistics-section">
              <h2 className="section-title">Dépenses des 7 derniers jours</h2>
              {last7DaysData.some((d) => d.amount > 0) ? (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={last7DaysData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: number) => formatAmount(value)}
                        labelFormatter={(label, payload) => {
                          if (payload && payload[0]) {
                            return payload[0].payload.fullDate;
                          }
                          return label;
                        }}
                      />
                      <Bar dataKey="amount" fill="#2e7d32" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="no-data">Aucune donnée disponible</p>
              )}
            </div>
          )}

          {/* Graphique des 6 derniers mois */}
          <div className="statistics-section">
            <h2 className="section-title">Comparaison des 6 derniers mois</h2>
            {last6MonthsData.some((d) => d.amount > 0) ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={last6MonthsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => formatAmount(value)}
                      labelFormatter={(label, payload) => {
                        if (payload && payload[0]) {
                          return payload[0].payload.fullMonth;
                        }
                        return label;
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="#2e7d32" 
                      strokeWidth={3}
                      dot={{ fill: '#2e7d32', r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="no-data">Aucune donnée disponible</p>
            )}
          </div>

          {/* Répartition par catégorie */}
          <div className="statistics-section">
            <h2 className="section-title">Répartition par catégorie</h2>
            {categoryData.length > 0 ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatAmount(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="no-data">Aucune donnée disponible</p>
            )}
          </div>

          {/* Top 5 des plus grandes dépenses */}
          {topExpenses.length > 0 && (
            <div className="statistics-section">
              <h2 className="section-title">Top 5 des plus grandes dépenses</h2>
              <div className="top-expenses-list">
                {topExpenses.map((expense, index) => (
                  <div key={expense.id || index} className="top-expense-item">
                    <div className="top-expense-rank">#{index + 1}</div>
                    <div className="top-expense-info">
                      <div className="top-expense-header">
                        <span className="top-expense-category">{expense.category}</span>
                        <span className="top-expense-amount">{formatAmount(expense.amount)}</span>
                      </div>
                      {expense.description && (
                        <p className="top-expense-description">{expense.description}</p>
                      )}
                      <p className="top-expense-date">{format(new Date(expense.date), 'dd MMMM yyyy', { locale: fr })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Statistiques par jour de la semaine */}
          {weekdayStats.length > 0 && (
            <div className="statistics-section">
              <h2 className="section-title">Statistiques par jour de la semaine</h2>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weekdayStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip 
                      formatter={(value: number, name: string) => {
                        if (name === 'total') return formatAmount(value);
                        if (name === 'average') return formatAmount(value);
                        return value;
                      }}
                      labelFormatter={(label) => label}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="total" fill="#2e7d32" name="Total" radius={[8, 8, 0, 0]} />
                    <Bar yAxisId="right" dataKey="average" fill="#4ECDC4" name="Moyenne" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="weekday-stats-list">
                {weekdayStats.map((day) => (
                  <div key={day.name} className="weekday-stat-item">
                    <span className="weekday-name">{day.name}</span>
                    <div className="weekday-details">
                      <span className="weekday-total">{formatAmount(day.total)}</span>
                      <span className="weekday-count">({day.count} dépenses)</span>
                      <span className="weekday-average">Moy: {formatAmount(day.average)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Détails par catégorie */}
          <div className="statistics-section">
            <h2 className="section-title">Détails par catégorie</h2>
            <div className="category-list">
              {categoryData.length > 0 ? (
                categoryData.map((item, index) => {
                  const percentage = generalStats.total > 0 
                    ? ((item.value / generalStats.total) * 100).toFixed(1)
                    : '0';
                  return (
                  <div key={item.name} className="category-item">
                    <div
                      className="category-color"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div className="category-info">
                        <div className="category-name-wrapper">
                      <span className="category-name">{item.name}</span>
                          <span className="category-percentage">{percentage}%</span>
                        </div>
                        <div className="category-amount-wrapper">
                      <span className="category-amount">{formatAmount(item.value)}</span>
                          <div 
                            className="category-progress-bar"
                            style={{ 
                              width: `${percentage}%`,
                              backgroundColor: COLORS[index % COLORS.length]
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="no-data">Aucune dépense enregistrée</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StatisticsScreen;

