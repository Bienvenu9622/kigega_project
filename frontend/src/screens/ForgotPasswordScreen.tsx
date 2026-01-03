import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { Icons } from '../utils/icons';
import './AuthScreen.css';

const ForgotPasswordScreen: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setResetToken(null);

    if (!email) {
      setError('Veuillez saisir votre email');
      return;
    }

    if (!email.includes('@')) {
      setError('Veuillez saisir un email valide');
      return;
    }

    setIsLoading(true);
    try {
      await authService.requestPasswordReset(email);
      setSuccess(true);
      
      // En mode développement, le token est retourné dans la réponse
      // En production, il sera envoyé par email
      if (process.env.NODE_ENV === 'development') {
        // Note: Le token devrait être dans la réponse, mais pour l'instant
        // on affiche un message générique
        console.log('En mode développement, vérifiez les logs du serveur pour le token');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 
                          err.response?.data?.message || 
                          err.message || 
                          'Erreur lors de la demande de réinitialisation';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">
            {React.createElement(Icons.Wallet as React.ComponentType<any>, { style: { fontSize: '64px', color: '#005A9C' } })}
          </div>
          <h1 className="auth-title">Mot de passe oublié</h1>
          <p className="auth-subtitle">Entrez votre email pour recevoir un lien de réinitialisation</p>
        </div>

        {success ? (
          <div className="auth-success-message">
            <div className="success-icon">✓</div>
            <h2>Email envoyé !</h2>
            <p>
              Si cet email existe dans notre système, vous recevrez un lien de réinitialisation.
            </p>
            {process.env.NODE_ENV === 'development' && (
              <div className="dev-note">
                <p><strong>Mode développement :</strong></p>
                <p>Vérifiez les logs du serveur pour obtenir le token de réinitialisation.</p>
                <p>Ou utilisez directement le lien de réinitialisation avec le token.</p>
              </div>
            )}
            <Link to="/login" className="auth-link-button">
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              className="auth-button"
              disabled={isLoading}
            >
              {isLoading ? 'Envoi...' : 'Envoyer le lien de réinitialisation'}
            </button>
          </form>
        )}

        <div className="auth-divider">
          <span>ou</span>
        </div>

        <Link to="/login" className="auth-link-button">
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordScreen;

