const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Expense = sequelize.define('Expense', {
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
      allowNull: false,
      field: 'category_name',
      validate: {
        len: [1, 100]
      }
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
        max: 999999.99
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: [0, 1000]
      }
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_recurring'
    },
    recurringType: {
      type: DataTypes.ENUM('daily', 'weekly', 'monthly', 'yearly'),
      allowNull: true,
      field: 'recurring_type'
    },
    recurringEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'recurring_end_date'
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 255]
      }
    },
    paymentMethod: {
      type: DataTypes.ENUM('cash', 'card', 'bank_transfer', 'mobile_payment', 'other'),
      allowNull: true,
      field: 'payment_method'
    },
    isDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_deleted'
    }
  }, {
    tableName: 'expenses',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['category_id']
      },
      {
        fields: ['date']
      },
      {
        fields: ['user_id', 'date']
      },
      {
        fields: ['user_id', 'category_name']
      },
      {
        fields: ['amount']
      }
    ],
    hooks: {
      beforeCreate: (expense) => {
        // S'assurer que la date est au format correct
        if (expense.date && typeof expense.date === 'string') {
          expense.date = new Date(expense.date);
        }
      },
      beforeUpdate: (expense) => {
        if (expense.changed('date') && expense.date && typeof expense.date === 'string') {
          expense.date = new Date(expense.date);
        }
      }
    }
  });

  // Méthodes d'instance
  Expense.prototype.getFormattedAmount = function() {
    return parseFloat(this.amount).toFixed(2);
  };

  Expense.prototype.getFormattedDate = function() {
    return this.date.toISOString().split('T')[0];
  };

  Expense.prototype.softDelete = function() {
    this.isDeleted = true;
    return this.save();
  };

  Expense.prototype.restore = function() {
    this.isDeleted = false;
    return this.save();
  };

  // Méthodes statiques
  Expense.getTotalByUser = function(userId, startDate, endDate) {
    return this.sum('amount', {
      where: {
        userId,
        date: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        isDeleted: false
      }
    });
  };

  Expense.getTotalByCategory = function(userId, categoryName, startDate, endDate) {
    return this.sum('amount', {
      where: {
        userId,
        categoryName,
        date: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        isDeleted: false
      }
    });
  };

  Expense.getExpensesByUser = function(userId, options = {}) {
    const {
      startDate,
      endDate,
      categoryName,
      limit = 50,
      offset = 0,
      orderBy = 'date',
      orderDirection = 'DESC'
    } = options;

    const where = {
      userId,
      isDeleted: false
    };

    if (startDate && endDate) {
      where.date = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    if (categoryName) {
      where.categoryName = categoryName;
    }

    return this.findAndCountAll({
      where,
      limit,
      offset,
      order: [[orderBy, orderDirection]],
      include: [
        {
          model: sequelize.models.Category,
          as: 'category',
          required: false
        }
      ]
    });
  };

  Expense.getCategoryStats = function(userId, startDate, endDate) {
    return this.findAll({
      attributes: [
        'categoryName',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        userId,
        date: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        isDeleted: false
      },
      group: ['categoryName'],
      order: [[sequelize.fn('SUM', sequelize.col('amount')), 'DESC']]
    });
  };

  return Expense;
};













