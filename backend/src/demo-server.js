const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de sécurité
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true
}));

// Rate limiting désactivé en mode démo pour faciliter les tests
// En production, réactiver avec des limites appropriées
if (process.env.NODE_ENV !== 'production') {
  // Mode développement/démo : pas de limite
  console.log('Mode démo : Rate limiting désactivé');
} else {
  // Mode production : rate limiting actif
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limite chaque IP à 100 requêtes par windowMs
    message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);
}

// Logging
app.use(morgan('combined'));

// Parsing des données
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware de logging pour toutes les requêtes (AVANT les routes)
app.use((req, res, next) => {
  console.log(`\n[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Données de démonstration en mémoire
let users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    phoneNumber: '+33123456789',
    whatsappNumber: '+33123456789',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let expenses = [
  {
    id: '1',
    userId: '1',
    amount: 15.50,
    category: 'Alimentation',
    description: 'Déjeuner au restaurant',
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    userId: '1',
    amount: 8.20,
    category: 'Transport',
    description: 'Ticket de métro',
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '3',
    userId: '1',
    amount: 25.00,
    category: 'Loisirs',
    description: 'Cinéma',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Hier
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let categories = [
  { id: '1', name: 'Alimentation', icon: '🍽️', color: '#FF6B6B', isDefault: true },
  { id: '2', name: 'Transport', icon: '🚗', color: '#4ECDC4', isDefault: true },
  { id: '3', name: 'Logement', icon: '🏠', color: '#45B7D1', isDefault: true },
  { id: '4', name: 'Loisirs', icon: '🎮', color: '#96CEB4', isDefault: true },
  { id: '5', name: 'Études', icon: '📚', color: '#FFEAA7', isDefault: true },
  { id: '6', name: 'Shopping', icon: '🛍️', color: '#DDA0DD', isDefault: true },
  { id: '7', name: 'Autre', icon: '📦', color: '#95A5A6', isDefault: true }
];

// Route racine
app.get('/', (req, res) => {
  res.json({ 
    message: 'Student Finance Tracker API',
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    mode: 'DEMO',
    endpoints: {
      health: '/health',
      api: '/api',
      demo: '/api/demo'
    }
  });
});

// Routes de santé
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    mode: 'DEMO'
  });
});

// Routes d'authentification (mode démo)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'demo@student.com' && password === 'demo123') {
    res.json({
      success: true,
      message: 'Connexion réussie (Mode Démo)',
      data: {
        user: users[0],
        token: 'demo-jwt-token-12345',
        refreshToken: 'demo-refresh-token-12345'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      error: {
        message: 'Identifiants invalides',
        details: 'Utilisez demo@student.com / demo123'
      }
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  res.json({
    success: true,
    message: 'Inscription réussie (Mode Démo)',
    data: {
      user: users[0],
      token: 'demo-jwt-token-12345',
      refreshToken: 'demo-refresh-token-12345'
    }
  });
});

app.get('/api/auth/profile', (req, res) => {
  res.json({
    success: true,
    data: {
      user: users[0]
    }
  });
});

// Routes des dépenses
app.get('/api/expenses', (req, res) => {
  console.log('GET /api/expenses - Query:', req.query);
  const { page = 1, limit = 20, startDate, endDate, categoryName } = req.query;
  
  let filteredExpenses = [...expenses];
  
  if (startDate && endDate) {
    filteredExpenses = filteredExpenses.filter(expense => 
      expense.date >= startDate && expense.date <= endDate
    );
  }
  
  if (categoryName) {
    filteredExpenses = filteredExpenses.filter(expense => 
      expense.category === categoryName
    );
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedExpenses = filteredExpenses.slice(startIndex, endIndex);
  
  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const averageAmount = filteredExpenses.length > 0 ? totalAmount / filteredExpenses.length : 0;
  
  res.json({
    success: true,
    data: {
      expenses: paginatedExpenses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredExpenses.length,
        pages: Math.ceil(filteredExpenses.length / limit)
      },
      statistics: {
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        averageAmount: parseFloat(averageAmount.toFixed(2)),
        count: filteredExpenses.length
      }
    }
  });
});

app.post('/api/expenses', (req, res) => {
  console.log('✅ POST /api/expenses - Route atteinte!');
  console.log('POST /api/expenses - Body:', JSON.stringify(req.body, null, 2));
  console.log('POST /api/expenses - Headers:', JSON.stringify(req.headers, null, 2));
  const { amount, category, categoryName, description, date } = req.body;
  
  // Accepter soit 'category' soit 'categoryName' pour compatibilité
  const categoryValue = category || categoryName;
  
  if (!amount || !categoryValue) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Les champs amount et category sont requis',
        details: 'Veuillez fournir un montant et une catégorie'
      }
    });
  }
  
  // Normaliser le format de date (YYYY-MM-DD)
  let dateValue = date || new Date().toISOString().split('T')[0];
  if (dateValue.includes('T')) {
    dateValue = dateValue.split('T')[0];
  }
  
  const newExpense = {
    id: (expenses.length + 1).toString(),
    userId: '1',
    amount: parseFloat(amount),
    category: categoryValue,
    description: description || null,
    date: dateValue,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  expenses.unshift(newExpense);
  
  res.status(201).json({
    success: true,
    message: 'Dépense créée avec succès (Mode Démo)',
    data: {
      expense: newExpense
    }
  });
});

app.put('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  const expenseIndex = expenses.findIndex(expense => expense.id === id);
  
  if (expenseIndex === -1) {
    return res.status(404).json({
      success: false,
      error: {
        message: 'Dépense non trouvée',
        details: 'La dépense demandée n\'existe pas'
      }
    });
  }
  
  const updatedExpense = {
    ...expenses[expenseIndex],
    ...req.body,
    updatedAt: new Date()
  };
  
  expenses[expenseIndex] = updatedExpense;
  
  res.json({
    success: true,
    message: 'Dépense mise à jour avec succès (Mode Démo)',
    data: {
      expense: updatedExpense
    }
  });
});

app.delete('/api/expenses/:id', (req, res) => {
  const { id } = req.params;
  const expenseIndex = expenses.findIndex(expense => expense.id === id);
  
  if (expenseIndex === -1) {
    return res.status(404).json({
      success: false,
      error: {
        message: 'Dépense non trouvée',
        details: 'La dépense demandée n\'existe pas'
      }
    });
  }
  
  expenses.splice(expenseIndex, 1);
  
  res.json({
    success: true,
    message: 'Dépense supprimée avec succès (Mode Démo)'
  });
});

// Routes des catégories
app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    data: {
      categories
    }
  });
});

// Routes des budgets
app.get('/api/budgets', (req, res) => {
  res.json({
    success: true,
    data: {
      budgets: [
        {
          id: '1',
          userId: '1',
          amount: 1000,
          period: 'monthly',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          isGlobal: true,
          isActive: true
        }
      ]
    }
  });
});

// Routes des notifications
app.get('/api/notifications/settings', (req, res) => {
  res.json({
    success: true,
    data: {
      whatsappNumber: '+33123456789',
      dailyNotifications: true,
      monthlyNotifications: true,
      yearlyNotifications: true,
      budgetAlerts: true,
      dailyTime: '20:00',
      monthlyTime: '20:00',
      yearlyTime: '20:00',
      budgetAlertThreshold: 80
    }
  });
});

app.put('/api/notifications/settings', (req, res) => {
  res.json({
    success: true,
    message: 'Paramètres de notification mis à jour (Mode Démo)'
  });
});

app.post('/api/notifications/test', (req, res) => {
  res.json({
    success: true,
    message: 'Message de test envoyé (Mode Démo)'
  });
});

// Route de démonstration
app.get('/api/demo', (req, res) => {
  res.json({
    success: true,
    message: 'API de démonstration fonctionnelle',
    data: {
      users: users.length,
      expenses: expenses.length,
      categories: categories.length,
      totalExpenses: expenses.reduce((sum, expense) => sum + expense.amount, 0)
    }
  });
});

// Middleware de gestion des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).json({
    success: false,
    error: {
      message: 'Erreur interne du serveur',
      details: err.message
    }
  });
});

// Route 404 - Doit être la dernière route
app.use((req, res) => {
  console.log('404 - Route non trouvée:', req.method, req.originalUrl);
  res.status(404).json({
    success: false,
    error: {
      message: 'Route non trouvée',
      details: `La route ${req.method} ${req.originalUrl} n'existe pas`
    }
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur de démonstration démarré sur le port ${PORT}`);
  console.log(`📱 API disponible sur http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🎯 Mode démonstration: http://localhost:${PORT}/api/demo`);
  console.log(`\n📋 Identifiants de démonstration:`);
  console.log(`   Email: demo@student.com`);
  console.log(`   Mot de passe: demo123`);
  console.log(`\n✅ Routes enregistrées:`);
  console.log(`   POST /api/expenses - Ajouter une dépense`);
  console.log(`   GET  /api/expenses - Lister les dépenses`);
  console.log(`   PUT  /api/expenses/:id - Modifier une dépense`);
  console.log(`   DELETE /api/expenses/:id - Supprimer une dépense`);
});

module.exports = app;
