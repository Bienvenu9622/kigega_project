import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icons } from '../utils/icons';
import './SplashScreen.css';

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isLoading) {
        if (isAuthenticated) {
          navigate('/home');
        } else {
          navigate('/login');
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="splash-screen">
      <div className="splash-content">
        <div className="splash-logo">
          {React.createElement(Icons.Wallet as React.ComponentType<any>, { style: { fontSize: '80px', color: 'white' } })}
        </div>
        <h1 className="splash-title">FinanceTracker</h1>
        <p className="splash-subtitle">Gérez vos finances étudiantes</p>
        <div className="splash-loader"></div>
      </div>
    </div>
  );
};

export default SplashScreen;

