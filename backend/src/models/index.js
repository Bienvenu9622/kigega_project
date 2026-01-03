const { Sequelize } = require('sequelize');
require('dotenv').config();

// Configuration de la base de données
const sequelize = new Sequelize(
  process.env.DB_NAME || 'student_finance_tracker',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

// Import des modèles
const User = require('./User')(sequelize);
const Expense = require('./Expense')(sequelize);
const Category = require('./Category')(sequelize);
const Budget = require('./Budget')(sequelize);
const NotificationSettings = require('./NotificationSettings')(sequelize);
const InternalMessage = require('./InternalMessage')(sequelize);

// Définition des associations
User.hasMany(Expense, { foreignKey: 'user_id', as: 'expenses' });
Expense.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Budget, { foreignKey: 'user_id', as: 'budgets' });
Budget.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(NotificationSettings, { foreignKey: 'user_id', as: 'notificationSettings' });
NotificationSettings.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(InternalMessage, { foreignKey: 'user_id', as: 'messages' });
InternalMessage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Category.hasMany(Expense, { foreignKey: 'category_id', as: 'expenses' });
Expense.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Category.hasMany(Budget, { foreignKey: 'category_id', as: 'budgets' });
Budget.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Export des modèles et de l'instance Sequelize
module.exports = {
  sequelize,
  User,
  Expense,
  Category,
  Budget,
  NotificationSettings,
  InternalMessage
};













