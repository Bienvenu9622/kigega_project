/**
 * Script pour créer la base de données et toutes les tables PostgreSQL
 * Usage: node src/scripts/create-database.js
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

// Configuration de connexion à PostgreSQL (sans spécifier de base de données)
const adminSequelize = new Sequelize(
  'postgres', // Base de données système par défaut
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log
  }
);

// Nom de la base de données à créer
const DB_NAME = process.env.DB_NAME || 'student_finance_tracker';

async function createDatabase() {
  try {
    console.log('🔄 Connexion à PostgreSQL...');
    
    // Vérifier la connexion
    await adminSequelize.authenticate();
    console.log('✅ Connexion à PostgreSQL réussie');

    // Vérifier si la base de données existe déjà
    const [results] = await adminSequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`
    );

    if (results.length > 0) {
      console.log(`⚠️  La base de données "${DB_NAME}" existe déjà.`);
      console.log(`ℹ️  Les tables seront synchronisées (alter: true) sans supprimer les données existantes.`);
    } else {
      // Créer la base de données
      console.log(`🔄 Création de la base de données "${DB_NAME}"...`);
      await adminSequelize.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`✅ Base de données "${DB_NAME}" créée avec succès`);
    }

    // Fermer la connexion admin
    await adminSequelize.close();

    // Créer une nouvelle connexion à la base de données créée
    console.log('🔄 Connexion à la nouvelle base de données...');
    const sequelize = new Sequelize(
      DB_NAME,
      process.env.DB_USER || 'postgres',
      process.env.DB_PASSWORD || 'password',
      {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: console.log,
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

    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données établie');

    // Importer tous les modèles
    console.log('🔄 Chargement des modèles...');
    const User = require('../models/User')(sequelize);
    const Expense = require('../models/Expense')(sequelize);
    const Category = require('../models/Category')(sequelize);
    const Budget = require('../models/Budget')(sequelize);
    const NotificationSettings = require('../models/NotificationSettings')(sequelize);
    const InternalMessage = require('../models/InternalMessage')(sequelize);

    // Définir les associations
    console.log('🔄 Configuration des associations...');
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

    // Synchroniser les modèles avec la base de données (créer/mettre à jour uniquement ce qui a changé)
    console.log('🔄 Synchronisation des tables (seules les modifications seront appliquées)...');
    
    // Vérifier quelles tables existent déjà
    const [existingTables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);
    
    const existingTableNames = existingTables.map(t => t.table_name);
    console.log(`ℹ️  Tables existantes: ${existingTableNames.length > 0 ? existingTableNames.join(', ') : 'Aucune'}`);
    
    // Synchroniser avec alter: true (modifie uniquement ce qui a changé)
    await sequelize.sync({ 
      force: false,  // Ne pas supprimer les tables existantes
      alter: true    // Modifier uniquement les colonnes/tables qui ont changé
    });
    
    // Vérifier les tables après synchronisation
    const [finalTables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    
    const newTables = finalTables.filter(t => !existingTableNames.includes(t.table_name));
    if (newTables.length > 0) {
      console.log(`✅ Nouvelles tables créées: ${newTables.map(t => t.table_name).join(', ')}`);
    }
    
    const updatedTables = finalTables.filter(t => existingTableNames.includes(t.table_name));
    if (updatedTables.length > 0) {
      console.log(`✅ Tables mises à jour: ${updatedTables.map(t => t.table_name).join(', ')}`);
    }
    
    if (newTables.length === 0 && updatedTables.length === 0) {
      console.log('✅ Toutes les tables sont à jour, aucune modification nécessaire');
    }
    
    console.log('✅ Synchronisation terminée avec succès');

    // Afficher un résumé final
    console.log('\n📊 Résumé final des tables dans la base de données:');
    finalTables.forEach((table, index) => {
      const isNew = newTables.some(t => t.table_name === table.table_name);
      const marker = isNew ? '🆕' : '✅';
      console.log(`   ${marker} ${index + 1}. ${table.table_name}`);
    });

    console.log('\n✅ Base de données synchronisée avec succès!');
    console.log(`\n📝 Vous pouvez maintenant vous connecter à pgAdmin et voir la base de données "${DB_NAME}"`);
    console.log('💡 Note: Seules les modifications détectées dans les modèles ont été appliquées.');
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création de la base de données:', error);
    process.exit(1);
  }
}

// Exécuter le script
createDatabase();

