const { User } = require('../models');
const { generateToken, generateRefreshToken } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Joi = require('joi');

// Schémas de validation
const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Veuillez fournir un email valide',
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
    'string.min': 'Le prénom est requis',
    'string.max': 'Le prénom ne peut pas dépasser 50 caractères',
    'any.required': 'Le prénom est requis'
  }),
  lastName: Joi.string().min(1).max(50).required().messages({
    'string.min': 'Le nom est requis',
    'string.max': 'Le nom ne peut pas dépasser 50 caractères',
    'any.required': 'Le nom est requis'
  }),
  phoneNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().messages({
    'string.pattern.base': 'Veuillez fournir un numéro de téléphone valide'
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Veuillez fournir un email valide',
    'any.required': 'L\'email est requis'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Le mot de passe est requis'
  })
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Veuillez fournir un email valide',
    'any.required': 'L\'email est requis'
  })
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Le token est requis'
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
    })
});

const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(1).max(50).optional(),
  lastName: Joi.string().min(1).max(50).optional(),
  phoneNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().allow(''),
  whatsappNumber: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).optional().allow('')
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Le mot de passe actuel est requis'
  }),
  newPassword: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Le nouveau mot de passe doit contenir au moins 8 caractères',
      'string.max': 'Le nouveau mot de passe ne peut pas dépasser 128 caractères',
      'string.pattern.base': 'Le nouveau mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)',
      'any.required': 'Le nouveau mot de passe est requis'
    })
});

// Contrôleurs
const register = async (req, res) => {
  try {
    // Validation des données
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

    const { email, password, firstName, lastName, phoneNumber } = value;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'Utilisateur déjà existant',
          details: 'Un compte avec cet email existe déjà'
        }
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      phoneNumber: phoneNumber || null
    });

    // Générer les tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Mettre à jour la dernière connexion
    await user.update({ lastLogin: new Date() });

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      data: {
        user: user.toJSON(),
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de l\'inscription',
        details: 'Une erreur est survenue lors de la création du compte'
      }
    });
  }
};

const login = async (req, res) => {
  try {
    // Validation des données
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

    // Trouver l'utilisateur
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Identifiants invalides',
          details: 'Email ou mot de passe incorrect'
        }
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Identifiants invalides',
          details: 'Email ou mot de passe incorrect'
        }
      });
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Compte désactivé',
          details: 'Votre compte a été désactivé'
        }
      });
    }

    // Générer les tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Mettre à jour la dernière connexion
    await user.update({ lastLogin: new Date() });

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: user.toJSON(),
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la connexion',
        details: 'Une erreur est survenue lors de la connexion'
      }
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'emailVerificationToken', 'passwordResetToken', 'passwordResetExpires'] }
    });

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
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération du profil',
        details: 'Une erreur est survenue lors de la récupération du profil'
      }
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    // Validation des données
    const { error, value } = updateProfileSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Utilisateur non trouvé',
          details: 'L\'utilisateur demandé n\'existe pas'
        }
      });
    }

    // Mettre à jour l'utilisateur
    await user.update(value);

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: {
        user: user.toJSON()
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la mise à jour du profil',
        details: 'Une erreur est survenue lors de la mise à jour du profil'
      }
    });
  }
};

const changePassword = async (req, res) => {
  try {
    // Validation des données
    const { error, value } = changePasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    const { currentPassword, newPassword } = value;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Utilisateur non trouvé',
          details: 'L\'utilisateur demandé n\'existe pas'
        }
      });
    }

    // Vérifier le mot de passe actuel
    const isCurrentPasswordValid = await user.validatePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Mot de passe actuel incorrect',
          details: 'Le mot de passe actuel fourni est incorrect'
        }
      });
    }

    // Mettre à jour le mot de passe
    await user.update({ password: newPassword });

    res.json({
      success: true,
      message: 'Mot de passe modifié avec succès'
    });
  } catch (error) {
    console.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors du changement de mot de passe',
        details: 'Une erreur est survenue lors du changement de mot de passe'
      }
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    // Validation des données
    const { error, value } = forgotPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    const { email } = value;

    const user = await User.findByEmail(email);
    if (!user) {
      // Ne pas révéler si l'email existe ou non
      return res.json({
        success: true,
        message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
      });
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await user.update({
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires
    });

    // TODO: Envoyer l'email de réinitialisation
    // Pour l'instant, on retourne le token (à supprimer en production)
    res.json({
      success: true,
      message: 'Si cet email existe, vous recevrez un lien de réinitialisation',
      // À supprimer en production
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la demande de réinitialisation',
        details: 'Une erreur est survenue lors de la demande de réinitialisation'
      }
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    // Validation des données
    const { error, value } = resetPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    const { token, password } = value;

    const user = await User.findOne({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          [require('sequelize').Op.gt]: new Date()
        }
      }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Token invalide ou expiré',
          details: 'Le token de réinitialisation est invalide ou a expiré'
        }
      });
    }

    // Mettre à jour le mot de passe
    await user.update({
      password,
      passwordResetToken: null,
      passwordResetExpires: null
    });

    res.json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la réinitialisation du mot de passe:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la réinitialisation du mot de passe',
        details: 'Une erreur est survenue lors de la réinitialisation du mot de passe'
      }
    });
  }
};

const logout = async (req, res) => {
  try {
    // Dans une implémentation complète, on pourrait ajouter le token à une liste noire
    res.json({
      success: true,
      message: 'Déconnexion réussie'
    });
  } catch (error) {
    console.error('Erreur lors de la déconnexion:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la déconnexion',
        details: 'Une erreur est survenue lors de la déconnexion'
      }
    });
  }
};

// Callback Google OAuth
const googleCallback = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3001'}/login?error=google_auth_failed`);
    }

    // Générer les tokens
    const token = generateToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Mettre à jour la dernière connexion
    await user.update({ lastLogin: new Date() });

    // Rediriger vers le frontend avec les tokens
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    res.redirect(`${frontendUrl}/auth/google/callback?token=${token}&refreshToken=${refreshToken}&userId=${user.id}`);
  } catch (error) {
    console.error('Erreur lors du callback Google:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  googleCallback
};













