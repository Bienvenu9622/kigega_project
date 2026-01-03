import React, { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useMessages } from '../contexts/MessageContext';
import { Icons } from '../utils/icons';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unreadCount } = useMessages();

  const navItems = [
    { path: '/home', Icon: Icons.Dashboard, label: 'Accueil' },
    { path: '/expenses', Icon: Icons.Receipt, label: 'Dépenses' },
    { path: '/budgets', Icon: Icons.Money, label: 'Budgets' },
    { path: '/statistics', Icon: Icons.BarChart, label: 'Statistiques' },
    { path: '/messages', Icon: Icons.Mail, label: 'Messages', badge: unreadCount > 0 ? unreadCount : undefined },
    ...(user?.role === 'admin' ? [{ path: '/admin', Icon: Icons.Settings, label: 'Admin' }] : []),
    { path: '/settings', Icon: Icons.Settings, label: 'Paramètres' },
  ];

  return (
    <div className="layout">
      <header className="top-header">
        <div className="header-content">
          <div className="logo" onClick={() => navigate('/home')}>
            {React.createElement(Icons.Wallet as React.ComponentType<any>, { className: 'logo-icon' })}
            <span className="logo-text">FinanceTracker</span>
          </div>
          <div className="header-actions">
            {user && (
              <div className="user-menu">
                <span className="user-name">{user.firstName}</span>
                <button className="settings-btn" onClick={() => navigate('/settings')}>
                  {React.createElement(Icons.Settings as React.ComponentType<any>)}
                </button>
                <button className="logout-btn" onClick={logout}>
                  {React.createElement(Icons.LogOut as React.ComponentType<any>)}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="layout-content">{children}</main>
      <nav className="bottom-nav">
        {navItems.map((item) => {
          const IconComponent = item.Icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <div className="nav-icon-wrapper">
                {React.createElement(IconComponent as React.ComponentType<any>, { className: 'nav-icon' })}
                {item.badge && item.badge > 0 && (
                  <span className="nav-badge">{item.badge > 99 ? '99+' : item.badge}</span>
                )}
              </div>
              <span className="nav-label">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
