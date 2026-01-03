const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [1, 100]
      }
    },
    icon: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '📦',
      validate: {
        len: [1, 10]
      }
    },
    color: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '#95A5A6',
      validate: {
        is: /^#[0-9A-F]{6}$/i
      }
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_default'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'sort_order'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: [0, 500]
      }
    }
  }, {
    tableName: 'categories',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['is_default']
      },
      {
        fields: ['is_active']
      },
      {
        unique: true,
        fields: ['name', 'user_id']
      }
    ],
    hooks: {
      beforeCreate: async (category) => {
        // Si c'est une catégorie par défaut, s'assurer que userId est null
        if (category.isDefault) {
          category.userId = null;
        }
      },
      beforeUpdate: async (category) => {
        // Si on passe à isDefault = true, s'assurer que userId est null
        if (category.changed('isDefault') && category.isDefault) {
          category.userId = null;
        }
      }
    }
  });

  // Méthodes d'instance
  Category.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    return values;
  };

  Category.prototype.isUserCategory = function() {
    return this.userId !== null;
  };

  Category.prototype.isSystemCategory = function() {
    return this.isDefault && this.userId === null;
  };

  // Méthodes statiques
  Category.getDefaultCategories = function() {
    return [
      {
        name: 'Alimentation',
        icon: '🍽️',
        color: '#FF6B6B',
        isDefault: true,
        sortOrder: 1
      },
      {
        name: 'Transport',
        icon: '🚗',
        color: '#4ECDC4',
        isDefault: true,
        sortOrder: 2
      },
      {
        name: 'Logement',
        icon: '🏠',
        color: '#45B7D1',
        isDefault: true,
        sortOrder: 3
      },
      {
        name: 'Loisirs',
        icon: '🎮',
        color: '#96CEB4',
        isDefault: true,
        sortOrder: 4
      },
      {
        name: 'Études',
        icon: '📚',
        color: '#FFEAA7',
        isDefault: true,
        sortOrder: 5
      },
      {
        name: 'Shopping',
        icon: '🛍️',
        color: '#DDA0DD',
        isDefault: true,
        sortOrder: 6
      },
      {
        name: 'Autre',
        icon: '📦',
        color: '#95A5A6',
        isDefault: true,
        sortOrder: 7
      }
    ];
  };

  Category.initializeDefaultCategories = async function() {
    const defaultCategories = this.getDefaultCategories();
    
    for (const categoryData of defaultCategories) {
      await this.findOrCreate({
        where: {
          name: categoryData.name,
          isDefault: true
        },
        defaults: categoryData
      });
    }
  };

  Category.getUserCategories = function(userId) {
    return this.findAll({
      where: {
        [sequelize.Sequelize.Op.or]: [
          { isDefault: true },
          { userId }
        ],
        isActive: true
      },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']]
    });
  };

  Category.createUserCategory = function(userId, categoryData) {
    return this.create({
      ...categoryData,
      userId,
      isDefault: false
    });
  };

  Category.updateUserCategory = function(categoryId, userId, updateData) {
    return this.update(updateData, {
      where: {
        id: categoryId,
        userId,
        isDefault: false
      }
    });
  };

  Category.deleteUserCategory = function(categoryId, userId) {
    return this.update(
      { isActive: false },
      {
        where: {
          id: categoryId,
          userId,
          isDefault: false
        }
      }
    );
  };

  return Category;
};













