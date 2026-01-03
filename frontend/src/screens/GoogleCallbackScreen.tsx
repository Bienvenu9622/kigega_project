import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icons } from '../utils/icons';
import './AuthScreen.css';

const GoogleCallbackScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUserFromToken } = useAuth();
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    const refreshToken = searchParams.get('refreshToken');
    const userId = searchParams.get('userId');
    const errorParam = searchParams.get('error');

    if (errorParam) {
      setError('Échec de l\'authentification Google');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      return;
    }

    if (token && userId) {
      // Sauvegarder le token
      localStorage.setItem('auth_token', token);
      if (refreshToken) {
        localStorage.setItem('refresh_token', refreshToken);
      }

      // Charger les informations de l'utilisateur
      setUserFromToken(token);
      
      // Rediriger vers la page d'accueil
      navigate('/home');
    } else {
      setError('Token d\'authentification manquant');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    }
  }, [searchParams, navigate, setUserFromToken]);

  if (error) {
    return (
      <div className="auth-screen">
        <div className="auth-container">
          <div className="auth-header">
            <div className="auth-logo">
              {React.createElement(Icons.Wallet as React.ComponentType<any>, { 
                style: { fontSize: '64px', color: '#d32f2f' } 
              })}
            </div>
            <h1 className="auth-title">Erreur</h1>
            <p className="auth-subtitle">{error}</p>
            <p className="auth-subtitle" style={{ fontSize: '14px', marginTop: '10px' }}>
              Redirection en cours...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-screen">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">
            {React.createElement(Icons.Wallet as React.ComponentType<any>, { 
              style: { fontSize: '64px', color: '#005A9C' } 
            })}
          </div>
          <h1 className="auth-title">Connexion...</h1>
          <p className="auth-subtitle">Authentification Google en cours</p>
        </div>
      </div>
    </div>
  );
};

export default GoogleCallbackScreen;

