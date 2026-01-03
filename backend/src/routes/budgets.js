const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

// Toutes les routes nécessitent une authentification
router.use(auth);

// Routes pour les budgets (à implémenter)
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Routes des budgets - À implémenter',
    data: []
  });
});

router.post('/', (req, res) => {
  res.json({
    success: true,
    message: 'Création de budget - À implémenter'
  });
});

module.exports = router;













