const jwt = require('jsonwebtoken');
const { User } = require('../models');

const auth = async (req, res, next) => {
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

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password', 'emailVerificationToken', 'passwordResetToken', 'passwordResetExpires'] }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token invalide',
          details: 'L\'utilisateur associé à ce token n\'existe pas'
        }
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Compte désactivé',
          details: 'Votre compte a été désactivé'
        }
      });
    }

    req.user = user;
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
          details: 'Le token d\'authentification a expiré'
        }
      });
    }

    console.error('Erreur d\'authentification:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur d\'authentification',
        details: 'Une erreur est survenue lors de la vérification du token'
      }
    });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password', 'emailVerificationToken', 'passwordResetToken', 'passwordResetExpires'] }
    });

    req.user = user && user.isActive ? user : null;
    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

const adminAuth = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentification requise',
          details: 'Veuillez vous connecter pour accéder à cette ressource'
        }
      });
    }

    // Vérifier si l'utilisateur est admin (à implémenter selon vos besoins)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Accès refusé',
          details: 'Vous n\'avez pas les permissions nécessaires'
        }
      });
    }

    next();
  } catch (error) {
    console.error('Erreur d\'authentification admin:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur d\'authentification',
        details: 'Une erreur est survenue lors de la vérification des permissions'
      }
    });
  }
};

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
  );
};

module.exports = {
  auth,
  optionalAuth,
  adminAuth,
  generateToken,
  generateRefreshToken
};













