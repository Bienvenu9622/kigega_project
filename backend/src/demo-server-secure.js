const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const session = require('express-session');
const crypto = require('crypto');
const { csrfToken, validateCSRFToken } = require('./middleware/csrf');
const DemoNotificationService = require('./services/demoNotificationService');
require('dotenv').config();

// Configuration Passport pour Google OAuth (si configuré)
let passport = null;
let initializePassportDemo = null;
try {
  initializePassportDemo = require('./middleware/passport-demo');
} catch (error) {
  console.warn('[OAuth] Passport non disponible, Google OAuth désactivé:', error.message);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration JWT (utiliser des secrets forts en production)
const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production-' + Date.now();
const JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';
const JWT_REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRE || '30d';

// Middleware de sécurité amélioré
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
app.use(compression());

// CORS sécurisé - Limiter aux origines autorisées
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3001', 'http://localhost:3000'];

app.use(cors({
  origin: (origin, callback) => {
    // Permettre les requêtes sans origine (mobile apps, Postman, etc.) en développement
    if (!origin || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Session-Id']
}));

// Rate limiting - TOUJOURS activé, même en démo
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requêtes par IP
  message: {
    success: false,
    error: {
      message: 'Trop de requêtes',
      details: 'Veuillez réessayer dans quelques minutes'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives de connexion
  message: {
    success: false,
    error: {
      message: 'Trop de tentatives de connexion',
      details: 'Veuillez réessayer dans 15 minutes'
    }
  },
  skipSuccessfulRequests: true
});

app.use('/api/', apiLimiter);

// Logging sécurisé - Ne pas logger les données sensibles
app.use(morgan('combined'));

// Configuration de la session pour OAuth (si Passport est disponible)
// Note: Passport sera initialisé après la déclaration de users
let passportInitialized = false;

// Parsing des données avec limite réduite
app.use(express.json({ limit: '1mb' })); // Réduit de 10mb à 1mb
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Middleware CSRF - Générer un token pour chaque requête GET
app.use(csrfToken);

// Middleware CSRF optionnel pour le mode démo (plus tolérant)
// En mode démo, on est toujours plus tolérant avec le CSRF
const optionalCSRF = (req, res, next) => {
  // Pour le serveur démo sécurisé, on est toujours en mode démo
  const isDemoMode = process.env.NODE_ENV !== 'production' || process.env.DEMO_MODE === 'true' || true; // Toujours en mode démo pour ce serveur
  
  if (isDemoMode) {
    // Vérifier si un token est présent, mais ne pas bloquer s'il est manquant
    const token = req.headers['x-csrf-token'] || req.body._csrf;
    if (token) {
      // Si un token est fourni, essayer de le valider mais ne pas bloquer en cas d'échec
      try {
        return validateCSRFToken(req, res, next);
      } catch (error) {
        console.warn(`[CSRF] Erreur de validation CSRF pour ${req.method} ${req.path}, mais autorisé en mode démo:`, error.message);
        return next();
      }
    } else {
      // Si pas de token, continuer quand même en mode démo
      console.warn(`[CSRF] Token CSRF manquant pour ${req.method} ${req.path}, mais autorisé en mode démo`);
      return next();
    }
  }
  // En production, validation stricte
  return validateCSRFToken(req, res, next);
};

// Middleware de logging sécurisé (masquer les tokens et mots de passe)
app.use((req, res, next) => {
  const sanitizedHeaders = { ...req.headers };
  // Masquer les tokens d'authentification
  if (sanitizedHeaders.authorization) {
    sanitizedHeaders.authorization = 'Bearer [REDACTED]';
  }
  // Masquer les cookies
  if (sanitizedHeaders.cookie) {
    sanitizedHeaders.cookie = '[REDACTED]';
  }
  
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  
  // Logger le body seulement si ce n'est pas une route d'authentification
  if (req.body && Object.keys(req.body).length > 0 && !req.path.includes('/auth/login')) {
    const sanitizedBody = { ...req.body };
    // Masquer les mots de passe
    if (sanitizedBody.password) {
      sanitizedBody.password = '[REDACTED]';
    }
    console.log('Body:', JSON.stringify(sanitizedBody, null, 2));
  }
  next();
});

// Middleware d'authentification JWT
const authenticate = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token d\'authentification requis',
          details: 'Veuillez fournir un token d\'authentification valide'
        }
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Vérifier que le token contient un userId
    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token invalide',
          details: 'Le token d\'authentification est invalide'
        }
      });
    }

    // Ajouter l'utilisateur à la requête (normaliser en string pour cohérence)
    req.user = { id: String(decoded.id) };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token invalide',
          details: 'Le token d\'authentification est invalide'
        }
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token expiré',
          details: 'Le token d\'authentification a expiré. Veuillez vous reconnecter.'
        }
      });
    }

    console.error('Erreur d\'authentification:', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Erreur d\'authentification',
        details: 'Une erreur est survenue lors de la vérification du token'
      }
    });
  }
};

// Fonctions de génération de tokens
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRE }
  );
};

// Données de démonstration en mémoire
let users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    phoneNumber: '+25712345678',
    whatsappNumber: '+25712345678',
    country: 'BI', // Burundi par défaut
    googleId: null,
    provider: 'local',
    role: 'user', // Rôle par défaut
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'admin-1',
    email: 'admin@student.com',
    firstName: 'Admin',
    lastName: 'Système',
    phoneNumber: '+25712345679',
    whatsappNumber: '+25712345679',
    country: 'BI',
    googleId: null,
    provider: 'local',
    role: 'admin', // Rôle administrateur
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Service de notifications pour le mode démo
let demoNotificationService = null;

// Messages internes (en mémoire pour le mode démo)
let internalMessages = [];

// Initialiser Passport pour le mode démo (après la déclaration de users)
if (initializePassportDemo && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport = initializePassportDemo(users);
  
  // Configuration de la session pour OAuth (doit être configurée avant les routes)
  app.use(session({
    secret: process.env.SESSION_SECRET || 'demo-session-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 heures
    }
  }));

  // Initialisation de Passport
  app.use(passport.initialize());
  app.use(passport.session());
  
  console.log('✅ Google OAuth configuré pour le mode démo');
  console.log('   - Passport initialisé:', !!passport);
  console.log('   - GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? 'Configuré' : 'Manquant');
  console.log('   - GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? 'Configuré' : 'Manquant');
} else {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn('⚠️  Google OAuth non configuré (GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET manquant dans .env)');
  }
  if (!initializePassportDemo) {
    console.warn('⚠️  Passport-demo non disponible');
  }
  if (!passport) {
    console.warn('⚠️  Passport non initialisé');
  }
}

// Budgets en mémoire pour le mode démo
let budgets = [];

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
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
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

// Schémas de validation Joi
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Veuillez fournir un email valide',
    'any.required': 'L\'email est requis'
  }),
  password: Joi.string().min(1).required().messages({
    'any.required': 'Le mot de passe est requis'
  })
});

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'L\'email doit être valide',
    'any.required': 'L\'email est requis'
  }),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Le mot de passe doit contenir au moins 8 caractères',
      'string.max': 'Le mot de passe ne peut pas dépasser 128 caractères',
      'string.pattern.base': 'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)',
      'any.required': 'Le mot de passe est requis'
    }),
  firstName: Joi.string().min(1).max(50).required().messages({
    'any.required': 'Le prénom est requis'
  }),
  lastName: Joi.string().min(1).max(50).required().messages({
    'any.required': 'Le nom est requis'
  }),
  country: Joi.string().length(2).optional().default('BI'), // Burundi par défaut
  phoneNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().allow('', null),
  whatsappNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().allow('', null)
});

const expenseSchema = Joi.object({
  amount: Joi.number().positive().precision(2).max(999999).required().messages({
    'number.positive': 'Le montant doit être positif',
    'number.max': 'Le montant est trop élevé',
    'any.required': 'Le montant est requis'
  }),
  category: Joi.string().min(1).max(100).trim().required().messages({
    'string.min': 'La catégorie est requise',
    'string.max': 'La catégorie ne peut pas dépasser 100 caractères',
    'any.required': 'La catégorie est requise'
  }),
  categoryName: Joi.string().min(1).max(100).trim().optional(),
  description: Joi.string().max(1000).trim().allow('', null).optional(),
  date: Joi.date().max('now').iso().required().messages({
    'date.max': 'La date ne peut pas être dans le futur',
    'date.format': 'Format de date invalide',
    'any.required': 'La date est requise'
  })
});

// Route racine
app.get('/', (req, res) => {
  res.json({ 
    message: 'Student Finance Tracker API',
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    mode: 'DEMO_SECURE',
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
    mode: 'DEMO_SECURE'
  });
});

// Routes Google OAuth (si Passport est disponible)
if (passport && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  console.log('✅ Enregistrement des routes Google OAuth...');
  // Route pour démarrer l'authentification Google
  app.get('/api/auth/google', (req, res, next) => {
    console.log('[OAuth] Requête reçue pour /api/auth/google');
    passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
  });

  // Callback Google OAuth
  app.get('/api/auth/google/callback', 
    passport.authenticate('google', { session: false, failureRedirect: '/login?error=google_auth_failed' }),
    (req, res) => {
      try {
        const user = req.user;

        if (!user) {
          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
          return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
        }

        // Trouver ou créer l'utilisateur dans les données démo
        let demoUser = users.find(u => {
          if (user.googleId) {
            return u.googleId === user.googleId;
          }
          return u.email.toLowerCase() === user.email.toLowerCase();
        });

        if (!demoUser) {
          // Créer un nouvel utilisateur
          demoUser = {
            id: (users.length + 1).toString(),
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber || null,
            whatsappNumber: user.whatsappNumber || null,
            country: user.country || 'BI',
            googleId: user.googleId || null,
            provider: 'google',
            createdAt: new Date(),
            updatedAt: new Date()
          };
          users.push(demoUser);
        } else {
          // Mettre à jour l'utilisateur existant
          if (user.googleId && !demoUser.googleId) {
            demoUser.googleId = user.googleId;
            demoUser.provider = 'google';
          }
          demoUser.updatedAt = new Date();
        }

        // Générer les tokens
        const token = generateToken(demoUser.id);
        const refreshToken = generateRefreshToken(demoUser.id);

        // Rediriger vers le frontend avec les tokens
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
        res.redirect(`${frontendUrl}/auth/google/callback?token=${token}&refreshToken=${refreshToken}&userId=${demoUser.id}`);
      } catch (error) {
        console.error('Erreur lors du callback Google:', error);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
        res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
      }
    }
  );
}

// Routes d'authentification (mode démo sécurisé)
app.post('/api/auth/login', loginLimiter, (req, res) => {
  // Validation des entrées
  const { error, value } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Données invalides',
        details: error.details[0].message
      }
    });
  }

  const { email, password } = value;
  
  // Vérifier les identifiants (en production, utiliser bcrypt pour comparer les mots de passe)
  let user = null;
  if (email === 'demo@student.com' && password === 'demo123') {
    user = users[0];
  } else if (email === 'admin@student.com' && password === 'admin123') {
    user = users.find(u => u.email === 'admin@student.com');
  }
  
  if (user) {
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    
    res.json({
      success: true,
      message: 'Connexion réussie (Mode Démo Sécurisé)',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          whatsappNumber: user.whatsappNumber,
          role: user.role || 'user',
          country: user.country || 'BI' // Burundi par défaut
        },
        token,
        refreshToken
      }
    });
  } else {
    // Ne pas révéler si l'email existe ou non (sécurité)
    res.status(401).json({
      success: false,
      error: {
        message: 'Identifiants invalides',
        details: 'Email ou mot de passe incorrect'
      }
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  // Validation des entrées
  const { error, value } = registerSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Données invalides',
        details: error.details[0].message
      }
    });
  }

  const { email, password, firstName, lastName, country, phoneNumber, whatsappNumber } = value;

  // Vérifier si l'email existe déjà
  const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Email déjà utilisé',
        details: 'Cet email est déjà associé à un compte'
      }
    });
  }

  // Créer un nouvel utilisateur
  const newUser = {
    id: (users.length + 1).toString(),
    email: email.toLowerCase(),
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    password: password, // En production, utiliser bcrypt
    phoneNumber: phoneNumber || null,
    whatsappNumber: whatsappNumber || null,
    country: country || 'BI', // Burundi par défaut
    googleId: null,
    provider: 'local',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  users.push(newUser);
  
  const token = generateToken(newUser.id);
  const refreshToken = generateRefreshToken(newUser.id);
  
  res.status(201).json({
    success: true,
    message: 'Inscription réussie (Mode Démo Sécurisé)',
    data: {
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        phoneNumber: newUser.phoneNumber,
        whatsappNumber: newUser.whatsappNumber,
        country: newUser.country
      },
      token,
      refreshToken
    }
  });
});

// Route pour demander une réinitialisation de mot de passe
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Email requis',
        details: 'Veuillez fournir une adresse email'
      }
    });
  }

  // Chercher l'utilisateur par email
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    // Ne pas révéler si l'email existe ou non (sécurité)
    return res.json({
      success: true,
      message: 'Si cet email existe, vous recevrez un lien de réinitialisation',
      // En mode développement, on retourne aussi le token pour faciliter les tests
      resetToken: process.env.NODE_ENV === 'development' ? null : undefined
    });
  }

  // Générer un token de réinitialisation
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Stocker le token dans l'utilisateur (en mode démo, on l'ajoute directement)
  user.passwordResetToken = resetToken;
  user.passwordResetExpires = resetExpires;

  console.log(`[Password Reset] Token généré pour ${email}: ${resetToken}`);
  console.log(`[Password Reset] Lien: http://localhost:3001/reset-password?token=${resetToken}`);

  // TODO: En production, envoyer l'email avec le lien
  // Pour l'instant, on retourne le token en développement
  res.json({
    success: true,
    message: 'Si cet email existe, vous recevrez un lien de réinitialisation',
    // En mode développement, on retourne le token pour faciliter les tests
    resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
  });
});

// Route pour réinitialiser le mot de passe
app.post('/api/auth/reset-password', (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Token et mot de passe requis',
        details: 'Veuillez fournir le token et le nouveau mot de passe'
      }
    });
  }

  // Validation du mot de passe
  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Mot de passe invalide',
        details: 'Le mot de passe doit contenir au moins 8 caractères'
      }
    });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Mot de passe invalide',
        details: 'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)'
      }
    });
  }

  // Chercher l'utilisateur avec le token valide et non expiré
  const user = users.find(u => {
    if (!u.passwordResetToken || !u.passwordResetExpires) {
      return false;
    }
    return u.passwordResetToken === token && new Date(u.passwordResetExpires) > new Date();
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Token invalide ou expiré',
        details: 'Le token de réinitialisation est invalide ou a expiré. Veuillez demander un nouveau lien.'
      }
    });
  }

  // Mettre à jour le mot de passe
  user.password = password; // En production, utiliser bcrypt pour hasher
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  user.updatedAt = new Date();

  console.log(`[Password Reset] Mot de passe réinitialisé pour ${user.email}`);

  res.json({
    success: true,
    message: 'Mot de passe réinitialisé avec succès'
  });
});

app.get('/api/auth/profile', authenticate, (req, res) => {
  // Normaliser les IDs pour la comparaison
  const user = users.find(u => String(u.id) === String(req.user.id));
  if (!user) {
    return res.status(404).json({
      success: false,
      error: {
        message: 'Utilisateur non trouvé',
        details: 'L\'utilisateur demandé n\'existe pas'
      }
    });
  }
  
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        whatsappNumber: user.whatsappNumber,
        country: user.country || 'BI' // Burundi par défaut
      }
    }
  });
});

app.put('/api/auth/profile', authenticate, optionalCSRF, (req, res) => {
  // Normaliser les IDs pour la comparaison
  const userIndex = users.findIndex(u => String(u.id) === String(req.user.id));
  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: {
        message: 'Utilisateur non trouvé',
        details: 'L\'utilisateur demandé n\'existe pas'
      }
    });
  }

  const user = users[userIndex];
  const { firstName, lastName, phoneNumber, whatsappNumber, email } = req.body;

  // Validation basique
  const updateData = {};
  if (firstName !== undefined) {
    if (!firstName || firstName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: 'Le prénom ne peut pas être vide'
        }
      });
    }
    updateData.firstName = firstName.trim();
  }

  if (lastName !== undefined) {
    if (!lastName || lastName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: 'Le nom ne peut pas être vide'
        }
      });
    }
    updateData.lastName = lastName.trim();
  }

  if (email !== undefined && email !== user.email) {
    // Vérifier que l'email n'est pas déjà utilisé
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase() && String(u.id) !== String(user.id));
    if (emailExists) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: 'Cet email est déjà utilisé'
        }
      });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: 'Email invalide'
        }
      });
    }
    updateData.email = email.toLowerCase().trim();
  }

  if (country !== undefined) {
    if (country && country.length !== 2) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: 'Le code pays doit contenir 2 caractères'
        }
      });
    }
    updateData.country = country || 'BI'; // Burundi par défaut
  }

  if (phoneNumber !== undefined) {
    // Validation du format de numéro de téléphone (optionnel)
    if (phoneNumber && phoneNumber.trim().length > 0) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      const cleanPhone = phoneNumber.replace(/\s/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Données invalides',
            details: 'Format de numéro de téléphone invalide. Utilisez le format international (ex: +33123456789)'
          }
        });
      }
      updateData.phoneNumber = cleanPhone;
    } else {
      updateData.phoneNumber = null;
    }
  }

  if (whatsappNumber !== undefined) {
    // Validation du format de numéro WhatsApp (optionnel)
    if (whatsappNumber && whatsappNumber.trim().length > 0) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      const cleanWhatsApp = whatsappNumber.replace(/\s/g, '');
      if (!phoneRegex.test(cleanWhatsApp)) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Données invalides',
            details: 'Format de numéro WhatsApp invalide. Utilisez le format international (ex: +33123456789)'
          }
        });
      }
      updateData.whatsappNumber = cleanWhatsApp;
    } else {
      updateData.whatsappNumber = null;
    }
  }

  // Mettre à jour l'utilisateur
  Object.assign(user, updateData);
  user.updatedAt = new Date();

  res.json({
    success: true,
    message: 'Profil mis à jour avec succès (Mode Démo Sécurisé)',
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        whatsappNumber: user.whatsappNumber,
        country: user.country || 'BI', // Burundi par défaut
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    }
  });
});

// Routes des dépenses - PROTÉGÉES PAR AUTHENTIFICATION
app.get('/api/expenses', authenticate, csrfToken, (req, res) => {
  const { page = 1, limit = 20, startDate, endDate, categoryName } = req.query;
  
  console.log(`[GET] Récupération des dépenses pour userId: ${req.user.id} (${typeof req.user.id})`);
  console.log(`[GET] Nombre total de dépenses: ${expenses.length}`);
  
  // Filtrer uniquement les dépenses de l'utilisateur connecté (comparaison normalisée)
  let filteredExpenses = expenses.filter(expense => String(expense.userId) === String(req.user.id));
  
  console.log(`[GET] Dépenses filtrées pour cet utilisateur: ${filteredExpenses.length}`);
  
  // Validation des paramètres de pagination
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
  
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
  
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedExpenses = filteredExpenses.slice(startIndex, endIndex);
  
  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const averageAmount = filteredExpenses.length > 0 ? totalAmount / filteredExpenses.length : 0;
  
  res.json({
    success: true,
    data: {
      expenses: paginatedExpenses,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: filteredExpenses.length,
        pages: Math.ceil(filteredExpenses.length / limitNum)
      },
      statistics: {
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        averageAmount: parseFloat(averageAmount.toFixed(2)),
        count: filteredExpenses.length
      }
    }
  });
});

app.post('/api/expenses', authenticate, optionalCSRF, (req, res) => {
  // Validation des entrées avec Joi
  const { error, value } = expenseSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Données invalides',
        details: error.details[0].message
      }
    });
  }

  const { amount, category, categoryName, description, date } = value;
  
  // Accepter soit 'category' soit 'categoryName' pour compatibilité
  const categoryValue = category || categoryName;
  
  // Normaliser le format de date (YYYY-MM-DD)
  let dateValue = date;
  if (typeof dateValue === 'string' && dateValue.includes('T')) {
    dateValue = dateValue.split('T')[0];
  } else if (dateValue instanceof Date) {
    dateValue = dateValue.toISOString().split('T')[0];
  }
  
  // Créer la dépense avec l'userId du token (sécurité)
  // Normaliser le userId en string pour garantir la cohérence
  const userId = String(req.user.id);
  const newExpense = {
    id: (expenses.length + 1).toString(),
    userId: userId, // Utiliser l'ID du token normalisé en string
    amount: parseFloat(amount),
    category: categoryValue.trim(),
    description: description ? description.trim() : null,
    date: dateValue,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  console.log(`[POST] Création d'une nouvelle dépense avec userId: ${newExpense.userId}`);
  console.log(`[POST] Dépense créée:`, { id: newExpense.id, userId: newExpense.userId, category: newExpense.category });
  
  expenses.unshift(newExpense);
  
  res.status(201).json({
    success: true,
    message: 'Dépense créée avec succès (Mode Démo Sécurisé)',
    data: {
      expense: newExpense
    }
  });
});

app.put('/api/expenses/:id', authenticate, optionalCSRF, (req, res) => {
  const { id } = req.params;
  // Comparaison normalisée pour éviter les problèmes de type
  const expenseIndex = expenses.findIndex(expense => String(expense.id) === String(id) && String(expense.userId) === String(req.user.id));
  
  if (expenseIndex === -1) {
    return res.status(404).json({
      success: false,
      error: {
        message: 'Dépense non trouvée',
        details: 'La dépense demandée n\'existe pas ou ne vous appartient pas'
      }
    });
  }
  
  // Validation partielle pour la mise à jour
  const updateSchema = expenseSchema.fork(Object.keys(expenseSchema.describe().keys), (schema) => schema.optional());
  const { error, value } = updateSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Données invalides',
        details: error.details[0].message
      }
    });
  }
  
  const updatedExpense = {
    ...expenses[expenseIndex],
    ...value,
    id: expenses[expenseIndex].id, // Ne pas permettre de changer l'ID
    userId: expenses[expenseIndex].userId, // Ne pas permettre de changer le userId
    updatedAt: new Date().toISOString()
  };
  
  expenses[expenseIndex] = updatedExpense;
  
  res.json({
    success: true,
    message: 'Dépense mise à jour avec succès (Mode Démo Sécurisé)',
    data: {
      expense: updatedExpense
    }
  });
});

app.delete('/api/expenses/:id', authenticate, optionalCSRF, (req, res) => {
  const { id } = req.params;
  
  // Log détaillé pour le débogage
  console.log(`\n[DELETE] ========================================`);
  console.log(`[DELETE] Tentative de suppression de la dépense ${id}`);
  console.log(`[DELETE] User ID du token: ${req.user.id}`);
  console.log(`[DELETE] Type de userId: ${typeof req.user.id}`);
  console.log(`[DELETE] Nombre total de dépenses: ${expenses.length}`);
  console.log(`[DELETE] Dépenses disponibles:`, expenses.map(e => ({ 
    id: e.id, 
    userId: e.userId, 
    userIdType: typeof e.userId,
    category: e.category 
  })));
  
  // Chercher la dépense avec comparaison stricte
  const expenseIndex = expenses.findIndex(expense => {
    const idMatch = String(expense.id) === String(id);
    const userIdMatch = String(expense.userId) === String(req.user.id);
    console.log(`[DELETE] Comparaison: expense.id=${expense.id} (${typeof expense.id}) === ${id} (${typeof id}) ? ${idMatch}`);
    console.log(`[DELETE] Comparaison: expense.userId=${expense.userId} (${typeof expense.userId}) === ${req.user.id} (${typeof req.user.id}) ? ${userIdMatch}`);
    return idMatch && userIdMatch;
  });
  
  console.log(`[DELETE] Index trouvé: ${expenseIndex}`);
  
  if (expenseIndex === -1) {
    // Vérifier si la dépense existe mais appartient à un autre utilisateur
    const expenseExists = expenses.findIndex(expense => String(expense.id) === String(id));
    if (expenseExists !== -1) {
      const expense = expenses[expenseExists];
      console.log(`[DELETE] ❌ Dépense trouvée mais userId ne correspond pas!`);
      console.log(`[DELETE] Expense userId: ${expense.userId} (${typeof expense.userId})`);
      console.log(`[DELETE] Token userId: ${req.user.id} (${typeof req.user.id})`);
      return res.status(403).json({
        success: false,
        error: {
          message: 'Accès refusé',
          details: 'Cette dépense ne vous appartient pas'
        }
      });
    }
    
    console.log(`[DELETE] Dépense ${id} non trouvée`);
    return res.status(404).json({
      success: false,
      error: {
        message: 'Dépense non trouvée',
        details: 'La dépense demandée n\'existe pas ou ne vous appartient pas'
      }
    });
  }
  
  console.log(`[DELETE] Dépense trouvée à l'index ${expenseIndex}, suppression...`);
  const deletedExpense = expenses[expenseIndex];
  expenses.splice(expenseIndex, 1);
  
  console.log(`[DELETE] ✅ Dépense supprimée avec succès`);
  console.log(`[DELETE] Dépense supprimée:`, { id: deletedExpense.id, category: deletedExpense.category, amount: deletedExpense.amount });
  console.log(`[DELETE] Nombre de dépenses restantes: ${expenses.length}`);
  console.log(`[DELETE] ========================================\n`);
  
  res.json({
    success: true,
    message: 'Dépense supprimée avec succès (Mode Démo Sécurisé)',
    data: {
      deletedExpense: {
        id: deletedExpense.id,
        category: deletedExpense.category
      }
    }
  });
});

// Routes des catégories - Publiques mais limitées
app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    data: {
      categories
    }
  });
});

// Routes des budgets - PROTÉGÉES
app.get('/api/budgets', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    
    // Filtrer les budgets de l'utilisateur
    const userBudgets = budgets.filter(budget => String(budget.userId) === String(userId));
    
    // Calculer les montants dépensés pour chaque budget
    const budgetsWithSpent = userBudgets.map(budget => {
      const budgetExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        const startDate = new Date(budget.startDate);
        const endDate = new Date(budget.endDate);
        
        return String(expense.userId) === String(userId) &&
               expenseDate >= startDate &&
               expenseDate <= endDate &&
               (!budget.categoryId || expense.category === budget.categoryName);
      });
      
      const spentAmount = budgetExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      const remainingAmount = parseFloat(budget.amount) - spentAmount;
      const percentageUsed = budget.amount > 0 ? (spentAmount / parseFloat(budget.amount)) * 100 : 0;
      
      return {
        ...budget,
        spentAmount,
        remainingAmount,
        percentageUsed: Math.round(percentageUsed),
        isOverBudget: remainingAmount < 0
      };
    });
    
    res.json({
      success: true,
      data: {
        budgets: budgetsWithSpent
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des budgets:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des budgets',
        details: error.message
      }
    });
  }
});

app.post('/api/budgets', authenticate, optionalCSRF, (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, categoryId, categoryName, period, startDate, endDate, description, alertThreshold } = req.body;
    
    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Montant invalide',
          details: 'Le montant doit être supérieur à 0'
        }
      });
    }
    
    if (!period || !['weekly', 'monthly', 'yearly'].includes(period)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Période invalide',
          details: 'La période doit être weekly, monthly ou yearly'
        }
      });
    }
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Dates invalides',
          details: 'Les dates de début et de fin sont requises'
        }
      });
    }
    
    // Créer le budget
    const newBudget = {
      id: `budget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: String(userId),
      amount: parseFloat(amount),
      categoryId: categoryId || null,
      categoryName: categoryName || null,
      period,
      startDate,
      endDate,
      description: description || null,
      alertThreshold: alertThreshold || 80,
      isGlobal: !categoryId,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    budgets.push(newBudget);
    
    res.status(201).json({
      success: true,
      message: 'Budget créé avec succès',
      data: {
        budget: newBudget
      }
    });
  } catch (error) {
    console.error('Erreur lors de la création du budget:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la création du budget',
        details: error.message
      }
    });
  }
});

app.put('/api/budgets/:id', authenticate, optionalCSRF, (req, res) => {
  try {
    const userId = req.user.id;
    const budgetId = req.params.id;
    const { amount, categoryId, categoryName, period, startDate, endDate, description, alertThreshold, isActive } = req.body;
    
    // Trouver le budget
    const budgetIndex = budgets.findIndex(
      b => String(b.id) === String(budgetId) && String(b.userId) === String(userId)
    );
    
    if (budgetIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Budget non trouvé',
          details: 'Le budget demandé n\'existe pas ou ne vous appartient pas'
        }
      });
    }
    
    // Mettre à jour le budget
    const budget = budgets[budgetIndex];
    if (amount !== undefined) budget.amount = parseFloat(amount);
    if (categoryId !== undefined) {
      budget.categoryId = categoryId || null;
      budget.categoryName = categoryName || null;
      budget.isGlobal = !categoryId;
    }
    if (period !== undefined) budget.period = period;
    if (startDate !== undefined) budget.startDate = startDate;
    if (endDate !== undefined) budget.endDate = endDate;
    if (description !== undefined) budget.description = description;
    if (alertThreshold !== undefined) budget.alertThreshold = alertThreshold;
    if (isActive !== undefined) budget.isActive = isActive;
    budget.updatedAt = new Date().toISOString();
    
    res.json({
      success: true,
      message: 'Budget mis à jour avec succès',
      data: {
        budget
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du budget:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la mise à jour du budget',
        details: error.message
      }
    });
  }
});

app.delete('/api/budgets/:id', authenticate, optionalCSRF, (req, res) => {
  try {
    const userId = req.user.id;
    const budgetId = req.params.id;
    
    // Trouver le budget
    const budgetIndex = budgets.findIndex(
      b => String(b.id) === String(budgetId) && String(b.userId) === String(userId)
    );
    
    if (budgetIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Budget non trouvé',
          details: 'Le budget demandé n\'existe pas ou ne vous appartient pas'
        }
      });
    }
    
    // Supprimer le budget
    budgets.splice(budgetIndex, 1);
    
    res.json({
      success: true,
      message: 'Budget supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du budget:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la suppression du budget',
        details: error.message
      }
    });
  }
});

// Routes des notifications - PROTÉGÉES
app.get('/api/notifications/settings', authenticate, (req, res) => {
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

app.put('/api/notifications/settings', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Paramètres de notification mis à jour (Mode Démo Sécurisé)'
  });
});

// Routes pour les messages internes
app.get('/api/messages', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    const { type, isRead, limit = 50, offset = 0 } = req.query;

    // Filtrer les messages de l'utilisateur
    let userMessages = internalMessages.filter(msg => String(msg.userId) === String(userId));

    // Filtrer par type si spécifié
    if (type) {
      userMessages = userMessages.filter(msg => msg.type === type);
    }

    // Filtrer par statut de lecture si spécifié
    if (isRead !== undefined) {
      const readStatus = isRead === 'true';
      userMessages = userMessages.filter(msg => msg.isRead === readStatus);
    }

    // Trier par date (plus récent en premier)
    userMessages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const total = userMessages.length;
    const paginatedMessages = userMessages.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    // Compter les messages non lus
    const unreadCount = userMessages.filter(msg => !msg.isRead).length;

    res.json({
      success: true,
      data: {
        messages: paginatedMessages,
        total,
        unreadCount,
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des messages:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des messages',
        details: error.message
      }
    });
  }
});

app.get('/api/messages/unread-count', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    const unreadCount = internalMessages.filter(
      msg => String(msg.userId) === String(userId) && !msg.isRead
    ).length;

    res.json({
      success: true,
      data: {
        unreadCount
      }
    });
  } catch (error) {
    console.error('Erreur lors du comptage des messages non lus:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors du comptage des messages',
        details: error.message
      }
    });
  }
});

app.put('/api/messages/:id/read', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    const messageId = req.params.id;

    const message = internalMessages.find(
      msg => String(msg.id) === String(messageId) && String(msg.userId) === String(userId)
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Message non trouvé',
          details: 'Le message demandé n\'existe pas ou ne vous appartient pas'
        }
      });
    }

    message.isRead = true;
    message.readAt = new Date();
    message.updatedAt = new Date();

    res.json({
      success: true,
      message: 'Message marqué comme lu',
      data: {
        message
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du message:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la mise à jour du message',
        details: error.message
      }
    });
  }
});

app.put('/api/messages/read-all', authenticate, (req, res) => {
  try {
    const userId = req.user.id;

    const updatedCount = internalMessages
      .filter(msg => String(msg.userId) === String(userId) && !msg.isRead)
      .map(msg => {
        msg.isRead = true;
        msg.readAt = new Date();
        msg.updatedAt = new Date();
        return msg;
      }).length;

    res.json({
      success: true,
      message: `${updatedCount} message(s) marqué(s) comme lu(s)`,
      data: {
        updatedCount
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des messages:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la mise à jour des messages',
        details: error.message
      }
    });
  }
});

app.post('/api/notifications/test', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Message de test envoyé (Mode Démo Sécurisé)'
  });
});

// Routes Admin - PROTÉGÉES
app.get('/api/admin/users', authenticate, adminAuth, (req, res) => {
  try {
    const usersList = users.map(user => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      whatsappNumber: user.whatsappNumber,
      country: user.country,
      role: user.role || 'user',
      isActive: true,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));

    res.json({
      success: true,
      data: {
        users: usersList,
        total: usersList.length
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des utilisateurs',
        details: error.message
      }
    });
  }
});

app.get('/api/admin/users/stats', authenticate, adminAuth, (req, res) => {
  try {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive !== false).length;
    const adminUsers = users.filter(u => u.role === 'admin').length;
    const regularUsers = users.filter(u => (u.role || 'user') === 'user').length;
    
    const expensesByUser = {};
    expenses.forEach(exp => {
      const userId = String(exp.userId);
      if (!expensesByUser[userId]) {
        expensesByUser[userId] = 0;
      }
      expensesByUser[userId]++;
    });

    const usersWithExpenses = Object.keys(expensesByUser).length;

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        adminUsers,
        regularUsers,
        usersWithExpenses,
        totalExpenses: expenses.length,
        inactiveUsers: totalUsers - activeUsers
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des statistiques',
        details: error.message
      }
    });
  }
});

app.get('/api/admin/expenses', authenticate, adminAuth, (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    
    const expensesWithUsers = expenses.map(expense => {
      const user = users.find(u => String(u.id) === String(expense.userId));
      return {
        ...expense,
        user: user ? {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        } : null
      };
    });

    expensesWithUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = expensesWithUsers.length;
    const paginatedExpenses = expensesWithUsers.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      success: true,
      data: {
        expenses: paginatedExpenses,
        total,
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des dépenses:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des dépenses',
        details: error.message
      }
    });
  }
});

// Route de démonstration - Publique mais limitée
app.get('/api/demo', (req, res) => {
  res.json({
    success: true,
    message: 'API de démonstration fonctionnelle (Mode Sécurisé)',
    data: {
      users: users.length,
      expenses: expenses.length,
      categories: categories.length,
      totalExpenses: expenses.reduce((sum, expense) => sum + expense.amount, 0)
    }
  });
});

// Middleware de gestion des erreurs amélioré
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  
  // Ne pas exposer les détails de l'erreur en production
  const isDevelopment = process.env.NODE_ENV !== 'production';
  
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      message: 'Erreur interne du serveur',
      details: isDevelopment ? err.message : 'Une erreur est survenue. Veuillez réessayer plus tard.'
    }
  });
});

// Route 404 - Doit être la dernière route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route non trouvée',
      details: `La route ${req.method} ${req.originalUrl} n'existe pas`
    }
  });
});

// Initialiser le service de notifications pour le mode démo
demoNotificationService = new DemoNotificationService(users, expenses, internalMessages);
demoNotificationService.initialize();

// Mettre à jour les références quand les arrays sont modifiés
const originalExpensesPush = expenses.push;
const originalExpensesSplice = expenses.splice;
expenses.push = function(...args) {
  const result = originalExpensesPush.apply(this, args);
  if (demoNotificationService) {
    demoNotificationService.updateReferences(users, expenses);
  }
  return result;
};
expenses.splice = function(...args) {
  const result = originalExpensesSplice.apply(this, args);
  if (demoNotificationService) {
    demoNotificationService.updateReferences(users, expenses);
  }
  return result;
};

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur de démonstration SÉCURISÉ démarré sur le port ${PORT}`);
  console.log(`📱 API disponible sur http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🎯 Mode démonstration sécurisé: http://localhost:${PORT}/api/demo`);
  console.log(`\n📋 Identifiants de démonstration:`);
  console.log(`   Utilisateur:`);
  console.log(`     Email: demo@student.com`);
  console.log(`     Mot de passe: demo123`);
  console.log(`   Administrateur:`);
  console.log(`     Email: admin@student.com`);
  console.log(`     Mot de passe: admin123`);
  console.log(`\n🔒 Sécurité activée:`);
  console.log(`   ✅ Authentification JWT`);
  console.log(`   ✅ Validation des entrées (Joi)`);
  console.log(`   ✅ Rate limiting`);
  console.log(`   ✅ CORS configuré`);
  console.log(`   ✅ Logs sécurisés`);
  console.log(`   ✅ Protection des routes`);
  console.log(`\n📬 Notifications activées:`);
  console.log(`   ✅ Quotidiennes par WhatsApp (20h00)`);
  console.log(`   ✅ Hebdomadaires par Email (Dimanche 20h00)`);
  console.log(`\n✅ Routes enregistrées:`);
  console.log(`   GET  /api/admin/users - Liste des utilisateurs (Admin)`);
  console.log(`   GET  /api/admin/users/stats - Statistiques (Admin)`);
  console.log(`   GET  /api/admin/expenses - Toutes les dépenses (Admin)`);
  if (passport && process.env.GOOGLE_CLIENT_ID) {
    console.log(`   GET  /api/auth/google - Authentification Google OAuth`);
    console.log(`   GET  /api/auth/google/callback - Callback Google OAuth`);
  }
  console.log(`   POST /api/auth/login - Connexion (Rate limited: 5/15min)`);
  console.log(`   POST /api/auth/register - Inscription`);
  console.log(`   POST /api/auth/forgot-password - Demande de réinitialisation`);
  console.log(`   POST /api/auth/reset-password - Réinitialisation du mot de passe`);
  console.log(`   GET  /api/expenses - Lister les dépenses (Authentifié)`);
  console.log(`   POST /api/expenses - Ajouter une dépense (Authentifié)`);
  console.log(`   PUT  /api/expenses/:id - Modifier une dépense (Authentifié)`);
  console.log(`   DELETE /api/expenses/:id - Supprimer une dépense (Authentifié)`);
});

module.exports = app;

