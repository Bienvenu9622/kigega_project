const { Expense, Category } = require('../models');
const Joi = require('joi');
const { Op } = require('sequelize');

// Schémas de validation
const createExpenseSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Le montant doit être positif',
    'any.required': 'Le montant est requis'
  }),
  categoryName: Joi.string().min(1).max(100).required().messages({
    'string.min': 'Le nom de la catégorie est requis',
    'string.max': 'Le nom de la catégorie ne peut pas dépasser 100 caractères',
    'any.required': 'Le nom de la catégorie est requis'
  }),
  description: Joi.string().max(1000).optional().allow(''),
  date: Joi.date().max('now').required().messages({
    'date.max': 'La date ne peut pas être dans le futur',
    'any.required': 'La date est requise'
  }),
  tags: Joi.array().items(Joi.string().max(50)).optional(),
  location: Joi.string().max(255).optional().allow(''),
  paymentMethod: Joi.string().valid('cash', 'card', 'bank_transfer', 'mobile_payment', 'other').optional()
});

const updateExpenseSchema = Joi.object({
  amount: Joi.number().positive().precision(2).optional(),
  categoryName: Joi.string().min(1).max(100).optional(),
  description: Joi.string().max(1000).optional().allow(''),
  date: Joi.date().max('now').optional(),
  tags: Joi.array().items(Joi.string().max(50)).optional(),
  location: Joi.string().max(255).optional().allow(''),
  paymentMethod: Joi.string().valid('cash', 'card', 'bank_transfer', 'mobile_payment', 'other').optional()
});

const getExpensesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  categoryName: Joi.string().optional(),
  minAmount: Joi.number().positive().optional(),
  maxAmount: Joi.number().positive().optional(),
  sortBy: Joi.string().valid('date', 'amount', 'categoryName', 'createdAt').default('date'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
});

// Contrôleurs
const createExpense = async (req, res) => {
  try {
    // Validation des données
    const { error, value } = createExpenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    const { amount, categoryName, description, date, tags, location, paymentMethod } = value;

    // Vérifier si la catégorie existe
    let category = await Category.findOne({
      where: {
        name: categoryName,
        [Op.or]: [
          { userId: req.user.id },
          { isDefault: true }
        ]
      }
    });

    // Si la catégorie n'existe pas, créer une catégorie utilisateur
    if (!category) {
      category = await Category.create({
        name: categoryName,
        userId: req.user.id,
        isDefault: false
      });
    }

    // Créer la dépense
    const expense = await Expense.create({
      userId: req.user.id,
      categoryId: category.id,
      categoryName: categoryName,
      amount,
      description: description || null,
      date,
      tags: tags || [],
      location: location || null,
      paymentMethod: paymentMethod || null
    });

    // Charger la dépense avec les relations
    const expenseWithRelations = await Expense.findByPk(expense.id, {
      include: [
        {
          model: Category,
          as: 'category',
          required: false
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Dépense créée avec succès',
      data: {
        expense: expenseWithRelations
      }
    });
  } catch (error) {
    console.error('Erreur lors de la création de la dépense:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la création de la dépense',
        details: 'Une erreur est survenue lors de la création de la dépense'
      }
    });
  }
};

const getExpenses = async (req, res) => {
  try {
    // Validation des paramètres de requête
    const { error, value } = getExpensesSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Paramètres invalides',
          details: error.details[0].message
        }
      });
    }

    const {
      page,
      limit,
      startDate,
      endDate,
      categoryName,
      minAmount,
      maxAmount,
      sortBy,
      sortOrder
    } = value;

    const offset = (page - 1) * limit;

    // Construire les conditions de recherche
    const where = {
      userId: req.user.id,
      isDeleted: false
    };

    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      where.date = {
        [Op.gte]: startDate
      };
    } else if (endDate) {
      where.date = {
        [Op.lte]: endDate
      };
    }

    if (categoryName) {
      where.categoryName = categoryName;
    }

    if (minAmount !== undefined || maxAmount !== undefined) {
      where.amount = {};
      if (minAmount !== undefined) {
        where.amount[Op.gte] = minAmount;
      }
      if (maxAmount !== undefined) {
        where.amount[Op.lte] = maxAmount;
      }
    }

    // Récupérer les dépenses
    const { count, rows: expenses } = await Expense.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: 'category',
          required: false
        }
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    // Calculer les statistiques
    const totalAmount = await Expense.sum('amount', { where });
    const averageAmount = count > 0 ? totalAmount / count : 0;

    res.json({
      success: true,
      data: {
        expenses,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        },
        statistics: {
          totalAmount: parseFloat(totalAmount || 0),
          averageAmount: parseFloat(averageAmount.toFixed(2)),
          count
        }
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des dépenses:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des dépenses',
        details: 'Une erreur est survenue lors de la récupération des dépenses'
      }
    });
  }
};

const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOne({
      where: {
        id,
        userId: req.user.id,
        isDeleted: false
      },
      include: [
        {
          model: Category,
          as: 'category',
          required: false
        }
      ]
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Dépense non trouvée',
          details: 'La dépense demandée n\'existe pas'
        }
      });
    }

    res.json({
      success: true,
      data: {
        expense
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la dépense:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération de la dépense',
        details: 'Une erreur est survenue lors de la récupération de la dépense'
      }
    });
  }
};

const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    // Validation des données
    const { error, value } = updateExpenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Données invalides',
          details: error.details[0].message
        }
      });
    }

    // Vérifier que la dépense existe et appartient à l'utilisateur
    const expense = await Expense.findOne({
      where: {
        id,
        userId: req.user.id,
        isDeleted: false
      }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Dépense non trouvée',
          details: 'La dépense demandée n\'existe pas'
        }
      });
    }

    // Si la catégorie change, vérifier qu'elle existe
    if (value.categoryName && value.categoryName !== expense.categoryName) {
      let category = await Category.findOne({
        where: {
          name: value.categoryName,
          [Op.or]: [
            { userId: req.user.id },
            { isDefault: true }
          ]
        }
      });

      if (!category) {
        category = await Category.create({
          name: value.categoryName,
          userId: req.user.id,
          isDefault: false
        });
      }

      value.categoryId = category.id;
    }

    // Mettre à jour la dépense
    await expense.update(value);

    // Charger la dépense mise à jour avec les relations
    const updatedExpense = await Expense.findByPk(expense.id, {
      include: [
        {
          model: Category,
          as: 'category',
          required: false
        }
      ]
    });

    res.json({
      success: true,
      message: 'Dépense mise à jour avec succès',
      data: {
        expense: updatedExpense
      }
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la dépense:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la mise à jour de la dépense',
        details: 'Une erreur est survenue lors de la mise à jour de la dépense'
      }
    });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOne({
      where: {
        id,
        userId: req.user.id,
        isDeleted: false
      }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Dépense non trouvée',
          details: 'La dépense demandée n\'existe pas'
        }
      });
    }

    // Suppression douce
    await expense.softDelete();

    res.json({
      success: true,
      message: 'Dépense supprimée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la dépense:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la suppression de la dépense',
        details: 'Une erreur est survenue lors de la suppression de la dépense'
      }
    });
  }
};

const getExpenseStatistics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {
      userId: req.user.id,
      isDeleted: false
    };

    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    }

    // Statistiques générales
    const totalAmount = await Expense.sum('amount', { where });
    const expenseCount = await Expense.count({ where });
    const averageAmount = expenseCount > 0 ? totalAmount / expenseCount : 0;

    // Statistiques par catégorie
    const categoryStats = await Expense.getCategoryStats(req.user.id, startDate, endDate);

    // Dépenses récentes
    const recentExpenses = await Expense.findAll({
      where: {
        userId: req.user.id,
        isDeleted: false
      },
      order: [['date', 'DESC']],
      limit: 5,
      include: [
        {
          model: Category,
          as: 'category',
          required: false
        }
      ]
    });

    res.json({
      success: true,
      data: {
        general: {
          totalAmount: parseFloat(totalAmount || 0),
          expenseCount,
          averageAmount: parseFloat(averageAmount.toFixed(2))
        },
        byCategory: categoryStats,
        recentExpenses
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Erreur lors de la récupération des statistiques',
        details: 'Une erreur est survenue lors de la récupération des statistiques'
      }
    });
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStatistics
};













