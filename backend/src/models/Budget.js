const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Budget = sequelize.define('Budget', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'category_id',
      references: {
        model: 'categories',
        key: 'id'
      }
    },
    categoryName: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'category_name'
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
        max: 999999.99
      }
    },
    period: {
      type: DataTypes.ENUM('weekly', 'monthly', 'yearly'),
      allowNull: false,
      defaultValue: 'monthly'
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'start_date'
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'end_date'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    alertThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 80,
      field: 'alert_threshold',
      validate: {
        min: 1,
        max: 100
      }
    },
    isGlobal: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_global'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: [0, 500]
      }
    },
    spentAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        // Cette valeur sera calculée dynamiquement
        return 0;
      }
    },
    remainingAmount: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.amount - this.spentAmount;
      }
    },
    percentageUsed: {
      type: DataTypes.VIRTUAL,
      get() {
        if (this.amount === 0) return 0;
        return Math.round((this.spentAmount / this.amount) * 100);
      }
    },
    isOverBudget: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.spentAmount > this.amount;
      }
    },
    isNearLimit: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.percentageUsed >= this.alertThreshold;
      }
    }
  }, {
    tableName: 'budgets',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['category_id']
      },
      {
        fields: ['user_id', 'period']
      },
      {
        fields: ['user_id', 'is_global']
      },
      {
        fields: ['start_date', 'end_date']
      },
      {
        fields: ['is_active']
      }
    ],
    hooks: {
      beforeCreate: (budget) => {
        // S'assurer que les dates sont au format correct
        if (budget.startDate && typeof budget.startDate === 'string') {
          budget.startDate = new Date(budget.startDate);
        }
        if (budget.endDate && typeof budget.endDate === 'string') {
          budget.endDate = new Date(budget.endDate);
        }

        // Définir isGlobal basé sur categoryId
        budget.isGlobal = !budget.categoryId;
      },
      beforeUpdate: (budget) => {
        if (budget.changed('startDate') && budget.startDate && typeof budget.startDate === 'string') {
          budget.startDate = new Date(budget.startDate);
        }
        if (budget.changed('endDate') && budget.endDate && typeof budget.endDate === 'string') {
          budget.endDate = new Date(budget.endDate);
        }

        // Mettre à jour isGlobal si categoryId change
        if (budget.changed('categoryId')) {
          budget.isGlobal = !budget.categoryId;
        }
      }
    }
  });

  // Méthodes d'instance
  Budget.prototype.getFormattedAmount = function() {
    return parseFloat(this.amount).toFixed(2);
  };

  Budget.prototype.getFormattedSpentAmount = function() {
    return parseFloat(this.spentAmount || 0).toFixed(2);
  };

  Budget.prototype.getFormattedRemainingAmount = function() {
    return parseFloat(this.remainingAmount || 0).toFixed(2);
  };

  Budget.prototype.isExpired = function() {
    const today = new Date();
    return new Date(this.endDate) < today;
  };

  Budget.prototype.isCurrent = function() {
    const today = new Date();
    return new Date(this.startDate) <= today && new Date(this.endDate) >= today;
  };

  Budget.prototype.getDaysRemaining = function() {
    const today = new Date();
    const endDate = new Date(this.endDate);
    const diffTime = endDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Méthodes statiques
  Budget.getUserBudgets = function(userId, options = {}) {
    const {
      period,
      isActive = true,
      includeExpired = false
    } = options;

    const where = { userId };

    if (isActive) {
      where.isActive = true;
    }

    if (period) {
      where.period = period;
    }

    if (!includeExpired) {
      where.endDate = {
        [sequelize.Sequelize.Op.gte]: new Date()
      };
    }

    return this.findAll({
      where,
      order: [['startDate', 'DESC']],
      include: [
        {
          model: sequelize.models.Category,
          as: 'category',
          required: false
        }
      ]
    });
  };

  Budget.getCurrentBudgets = function(userId) {
    const today = new Date();
    return this.findAll({
      where: {
        userId,
        isActive: true,
        startDate: {
          [sequelize.Sequelize.Op.lte]: today
        },
        endDate: {
          [sequelize.Sequelize.Op.gte]: today
        }
      },
      include: [
        {
          model: sequelize.models.Category,
          as: 'category',
          required: false
        }
      ],
      order: [['isGlobal', 'DESC'], ['startDate', 'DESC']]
    });
  };

  Budget.getGlobalBudget = function(userId, period = 'monthly') {
    const today = new Date();
    return this.findOne({
      where: {
        userId,
        isActive: true,
        isGlobal: true,
        period,
        startDate: {
          [sequelize.Sequelize.Op.lte]: today
        },
        endDate: {
          [sequelize.Sequelize.Op.gte]: today
        }
      }
    });
  };

  Budget.getCategoryBudget = function(userId, categoryId, period = 'monthly') {
    const today = new Date();
    return this.findOne({
      where: {
        userId,
        isActive: true,
        categoryId,
        period,
        startDate: {
          [sequelize.Sequelize.Op.lte]: today
        },
        endDate: {
          [sequelize.Sequelize.Op.gte]: today
        }
      },
      include: [
        {
          model: sequelize.models.Category,
          as: 'category',
          required: false
        }
      ]
    });
  };

  Budget.createOrUpdate = function(userId, budgetData) {
    const { categoryId, period, startDate, endDate } = budgetData;
    
    const where = {
      userId,
      period,
      startDate,
      endDate
    };

    if (categoryId) {
      where.categoryId = categoryId;
    } else {
      where.isGlobal = true;
    }

    return this.findOrCreate({
      where,
      defaults: {
        ...budgetData,
        userId
      }
    });
  };

  return Budget;
};













