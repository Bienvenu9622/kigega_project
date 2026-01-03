const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log de l'erreur
  console.error('❌ Erreur:', err);

  // Erreur de validation Sequelize
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(error => error.message).join(', ');
    error = {
      message: 'Erreur de validation',
      details: message,
      statusCode: 400
    };
  }

  // Erreur de contrainte unique Sequelize
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0].path;
    const message = `Cette valeur pour ${field} existe déjà`;
    error = {
      message: 'Erreur de contrainte unique',
      details: message,
      statusCode: 409
    };
  }

  // Erreur de clé étrangère Sequelize
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    error = {
      message: 'Erreur de référence',
      details: 'Référence invalide dans la base de données',
      statusCode: 400
    };
  }

  // Erreur de base de données
  if (err.name === 'SequelizeDatabaseError') {
    error = {
      message: 'Erreur de base de données',
      details: 'Une erreur est survenue lors de l\'accès aux données',
      statusCode: 500
    };
  }

  // Erreur JWT
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Token invalide',
      details: 'Le token d\'authentification est invalide',
      statusCode: 401
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expiré',
      details: 'Le token d\'authentification a expiré',
      statusCode: 401
    };
  }

  // Erreur de validation Joi
  if (err.isJoi) {
    const message = err.details.map(detail => detail.message).join(', ');
    error = {
      message: 'Erreur de validation',
      details: message,
      statusCode: 400
    };
  }

  // Erreur de limite de taux
  if (err.status === 429) {
    error = {
      message: 'Trop de requêtes',
      details: 'Vous avez dépassé la limite de requêtes autorisées',
      statusCode: 429
    };
  }

  // Erreur par défaut
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erreur interne du serveur';
  const details = error.details || null;

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details && { details }),
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    },
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    method: req.method
  });
};

const notFound = (req, res, next) => {
  const error = {
    message: 'Route non trouvée',
    details: `La route ${req.originalUrl} n'existe pas`,
    statusCode: 404
  };
  
  res.status(404).json({
    success: false,
    error: {
      message: error.message,
      details: error.details
    },
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    method: req.method
  });
};

module.exports = {
  errorHandler,
  notFound
};













