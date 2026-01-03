const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(auth);

// Routes pour les notifications (à implémenter)
router.get('/settings', (req, res) => {
  res.json({
    success: true,
    message: 'Paramètres de notification - À implémenter',
    data: {
      whatsappNumber: null,
      dailyNotifications: true,
      monthlyNotifications: true,
      yearlyNotifications: true,
      budgetAlerts: true
    }
  });
});

router.put('/settings', (req, res) => {
  res.json({
    success: true,
    message: 'Paramètres de notification mis à jour - À implémenter'
  });
});

router.post('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Message de test envoyé - À implémenter'
  });
});

module.exports = router;













