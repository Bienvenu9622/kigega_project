const crypto = require('crypto');

// Stockage en mémoire des tokens CSRF (en production, utiliser Redis)
const csrfTokens = new Map();

// Durée de vie d'un token CSRF (1 heure)
const CSRF_TOKEN_EXPIRE = 60 * 60 * 1000;

/**
 * Génère un token CSRF
 */
const generateCSRFToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Crée et stocke un token CSRF pour une session
 */
const createCSRFToken = (req, res) => {
  const token = generateCSRFToken();
  const expiresAt = Date.now() + CSRF_TOKEN_EXPIRE;
  
  // Stocker le token avec l'IP et le user agent pour plus de sécurité
  const sessionId = req.headers['x-session-id'] || req.ip;
  csrfTokens.set(token, {
    sessionId,
    expiresAt,
    userAgent: req.headers['user-agent']
  });
  
  return token;
};

/**
 * Valide un token CSRF
 */
const validateCSRFToken = (req, res, next) => {
  // Seulement pour les méthodes qui modifient les données
  if (!['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;
  const sessionId = req.headers['x-session-id'] || req.ip;

  if (!token) {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Token CSRF manquant',
        details: 'Un token CSRF est requis pour cette opération'
      }
    });
  }

  const tokenData = csrfTokens.get(token);

  if (!tokenData) {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Token CSRF invalide',
        details: 'Le token CSRF fourni est invalide ou a expiré'
      }
    });
  }

  // Vérifier l'expiration
  if (Date.now() > tokenData.expiresAt) {
    csrfTokens.delete(token);
    return res.status(403).json({
      success: false,
      error: {
        message: 'Token CSRF expiré',
        details: 'Le token CSRF a expiré. Veuillez en demander un nouveau.'
      }
    });
  }

  // Vérifier la session (optionnel mais recommandé)
  // En mode développement, on est plus tolérant avec la session
  if (process.env.NODE_ENV !== 'production' && tokenData.sessionId !== sessionId) {
    console.warn(`[CSRF] Session ID mismatch (${tokenData.sessionId} vs ${sessionId}), mais autorisé en mode démo`);
    // En mode démo, on continue quand même
  } else if (process.env.NODE_ENV === 'production' && tokenData.sessionId !== sessionId) {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Token CSRF invalide',
        details: 'Le token CSRF ne correspond pas à votre session'
      }
    });
  }

  // Token valide, continuer
  next();
};

/**
 * Middleware pour générer et envoyer un token CSRF
 */
const csrfToken = (req, res, next) => {
  // Générer un nouveau token pour chaque requête GET
  if (req.method === 'GET') {
    const token = createCSRFToken(req, res);
    res.setHeader('X-CSRF-Token', token);
    res.locals.csrfToken = token;
  }
  next();
};

/**
 * Nettoyer les tokens expirés (à appeler périodiquement)
 */
const cleanupExpiredTokens = () => {
  const now = Date.now();
  for (const [token, data] of csrfTokens.entries()) {
    if (now > data.expiresAt) {
      csrfTokens.delete(token);
    }
  }
};

// Nettoyer les tokens expirés toutes les heures
setInterval(cleanupExpiredTokens, 60 * 60 * 1000);

module.exports = {
  csrfToken,
  validateCSRFToken,
  createCSRFToken
};

