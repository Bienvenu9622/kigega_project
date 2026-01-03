import React from 'react';
import { useExpenses } from '../contexts/ExpenseContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { startOfMonth, endOfMonth } from 'date-fns';
import { Icons } from '../utils/icons';
import './QuickStatsCard.css';

const QuickStatsCard: React.FC = () => {
  const { expenses, getTotalExpensesForPeriod } = useExpenses();
  const { formatAmount } = useCurrency();

  const now = new Date();
  const startOfCurrentMonth = startOfMonth(now);
  const endOfCurrentMonth = endOfMonth(now);

  const totalThisMonth = getTotalExpensesForPeriod(startOfCurrentMonth, endOfCurrentMonth);
  const totalAllTime = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const averagePerDay = totalThisMonth / now.getDate();

  const stats = [
    {
      label: 'Ce mois',
      value: formatAmount(totalThisMonth),
      Icon: Icons.Calendar,
      color: '#005A9C',
    },
    {
      label: 'Total',
      value: formatAmount(totalAllTime),
      Icon: Icons.Wallet,
      color: '#005A9C',
    },
    {
      label: 'Moyenne/jour',
      value: formatAmount(averagePerDay),
      Icon: Icons.Trending,
      color: '#F37021',
    },
  ];

  return (
    <div className="quick-stats-card">
      {stats.map((stat, index) => {
        const IconComponent = stat.Icon;
        return (
          <div key={index} className="stat-item">
            <div className="stat-icon" style={{ backgroundColor: stat.color + '20' }}>
              {React.createElement(IconComponent as React.ComponentType<any>, { style: { fontSize: '24px', color: stat.color } })}
            </div>
          <div className="stat-content">
            <p className="stat-value">{stat.value}</p>
            <p className="stat-label">{stat.label}</p>
          </div>
        </div>
        );
      })}
    </div>
  );
};

export default QuickStatsCard;

