import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency, CURRENCIES } from '../contexts/CurrencyContext';
import { getCountryByCode, formatPhoneNumber, validatePhoneNumber, Country } from '../utils/countries';
import { fetchAllCountries, getDefaultCountry as getDefaultCountryAsync } from '../services/countriesService';
import Layout from '../components/Layout';
import './SettingsScreen.css';

const SettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    whatsappNumber: user?.whatsappNumber || '',
    country: (user as any)?.country || 'BI', // Burundi par défaut
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Charger les pays depuis l'API
    const loadCountries = async () => {
      try {
        setIsLoadingCountries(true);
        const allCountries = await fetchAllCountries();
        setCountries(allCountries);
        
        if (user) {
          const userCountry = (user as any)?.country || 'BI'; // Burundi par défaut
          const country = await getCountryByCode(userCountry) || await getDefaultCountryAsync();
          setSelectedCountry(country);
          setFormData({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email || '',
            phoneNumber: user.phoneNumber || '',
            whatsappNumber: user.whatsappNumber || '',
            country: userCountry,
          });
        }
      } catch (error) {
        console.error('Erreur lors du chargement des pays:', error);
      } finally {
        setIsLoadingCountries(false);
      }
    };

    loadCountries();
  }, [isAuthenticated, navigate, user]);

  const handleCountryChange = async (countryCode: string) => {
    const country = await getCountryByCode(countryCode) || await getDefaultCountryAsync();
    setSelectedCountry(country);
    setFormData({ ...formData, country: countryCode });
    
    // Formater automatiquement les numéros avec le nouveau code pays
    if (formData.phoneNumber && country) {
      const formattedPhone = formatPhoneNumber(formData.phoneNumber, country);
      setFormData({ ...formData, country: countryCode, phoneNumber: formattedPhone });
    }
    if (formData.whatsappNumber && country) {
      const formattedWhatsApp = formatPhoneNumber(formData.whatsappNumber, country);
      setFormData({ ...formData, country: countryCode, whatsappNumber: formattedWhatsApp });
    }
  };

  const handlePhoneChange = (value: string, field: 'phoneNumber' | 'whatsappNumber') => {
    // Formater automatiquement selon le pays sélectionné
    if (selectedCountry) {
      const formatted = formatPhoneNumber(value, selectedCountry);
      setFormData({ ...formData, [field]: formatted });
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  const handleSave = async () => {
    setSuccessMessage('');
    
    if (!selectedCountry) {
      setSuccessMessage('Veuillez sélectionner un pays');
      setTimeout(() => setSuccessMessage(''), 3000);
      return;
    }
    
    // Valider les numéros selon le pays
    if (formData.phoneNumber && !validatePhoneNumber(formData.phoneNumber, selectedCountry)) {
      setSuccessMessage('Format de numéro de téléphone invalide pour ' + selectedCountry.name);
      setTimeout(() => setSuccessMessage(''), 5000);
      return;
    }
    
    if (formData.whatsappNumber && !validatePhoneNumber(formData.whatsappNumber, selectedCountry)) {
      setSuccessMessage('Format de numéro WhatsApp invalide pour ' + selectedCountry.name);
      setTimeout(() => setSuccessMessage(''), 5000);
      return;
    }
    
    const success = await updateProfile(formData);
    if (success) {
      setIsEditing(false);
      setSuccessMessage('Profil mis à jour avec succès !');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await logout();
      navigate('/login');
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <Layout>
      <div className="settings-screen">
        <header className="settings-header">
          <h1 className="settings-title">Paramètres</h1>
        </header>

        <div className="settings-content">
          <div className="settings-section">
            <h2 className="section-title">Profil</h2>
            <div className="profile-info">
              <div className="profile-avatar">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div className="profile-details">
                <p className="profile-name">{user.firstName} {user.lastName}</p>
                <p className="profile-email">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <h2 className="section-title">Informations personnelles</h2>
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Pays</label>
              {isLoadingCountries ? (
                <div className="loading-countries">Chargement des pays...</div>
              ) : (
                <select
                  value={formData.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  disabled={!isEditing}
                  className="country-select"
                >
                  {countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.name} ({country.phoneCode})
                    </option>
                  ))}
                </select>
              )}
              <small className="form-help">Le format des numéros sera adapté selon votre pays</small>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!isEditing}
                placeholder="votre@email.com"
              />
              <small className="form-help">Utilisé pour les notifications hebdomadaires par email</small>
            </div>
            <div className="form-group">
              <label>
                Téléphone
                {selectedCountry && (
                  <span className="phone-code-hint"> {selectedCountry.flag} {selectedCountry.phoneCode}</span>
                )}
              </label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => handlePhoneChange(e.target.value, 'phoneNumber')}
                disabled={!isEditing || !selectedCountry}
                placeholder={selectedCountry?.example || '+25712345678'}
              />
              <small className="form-help">Exemple: {selectedCountry?.example || '+25712345678'}</small>
            </div>
            <div className="form-group">
              <label>
                Numéro WhatsApp
                {selectedCountry && (
                  <span className="phone-code-hint"> {selectedCountry.flag} {selectedCountry.phoneCode}</span>
                )}
              </label>
              <input
                type="tel"
                value={formData.whatsappNumber}
                onChange={(e) => handlePhoneChange(e.target.value, 'whatsappNumber')}
                disabled={!isEditing || !selectedCountry}
                placeholder={selectedCountry?.example || '+25712345678'}
              />
              <small className="form-help">Exemple: {selectedCountry?.example || '+25712345678'}. Utilisé pour les notifications quotidiennes</small>
            </div>
            {successMessage && (
              <div className="success-message">
                {successMessage}
              </div>
            )}
            {isEditing ? (
              <div className="form-actions">
                <button className="cancel-button" onClick={() => setIsEditing(false)}>
                  Annuler
                </button>
                <button className="save-button" onClick={handleSave}>
                  Enregistrer
                </button>
              </div>
            ) : (
              <button className="edit-button" onClick={() => setIsEditing(true)}>
                Modifier
              </button>
            )}
          </div>

          <div className="settings-section">
            <h2 className="section-title">Préférences</h2>
            <div className="form-group">
              <label>Devise</label>
              <select
                value={currency.code}
                onChange={(e) => {
                  const selected = CURRENCIES.find(c => c.code === e.target.value);
                  if (selected) {
                    setCurrency(selected);
                  }
                }}
                className="currency-select"
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.name} ({curr.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="settings-section">
            <h2 className="section-title">Compte</h2>
            <button className="settings-button" onClick={handleLogout}>
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsScreen;

