#!/usr/bin/env node

/**
 * Script d'aide pour configurer le mode production
 * Vérifie PostgreSQL et configure l'environnement
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');
const readline = require('readline');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function generateSecretKey() {
  return crypto.randomBytes(64).toString('hex');
}

async function checkPostgreSQL() {
  console.log('\n🔍 Vérification de PostgreSQL...\n');
  
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres', // On se connecte à la DB par défaut pour tester
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  };

  const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: 'postgres',
    logging: false,
  });

  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à PostgreSQL réussie!\n');
    await sequelize.close();
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion à PostgreSQL:', error.message);
    console.log('\n💡 Vérifiez que:');
    console.log('   1. PostgreSQL est installé');
    console.log('   2. Le service PostgreSQL est démarré');
    console.log('   3. Les identifiants dans .env sont corrects\n');
    return false;
  }
}

async function checkDatabase() {
  console.log('🔍 Vérification de la base de données...\n');
  
  const dbName = process.env.DB_NAME || 'student_finance_tracker';
  const sequelize = new Sequelize('postgres', process.env.DB_USER || 'postgres', process.env.DB_PASSWORD || '', {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
  });

  try {
    // Vérifier si la base existe
    const [results] = await sequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
    );
    
    if (results.length > 0) {
      console.log(`✅ La base de données '${dbName}' existe déjà.\n`);
      await sequelize.close();
      return true;
    } else {
      console.log(`⚠️  La base de données '${dbName}' n'existe pas.\n`);
      const create = await question('Voulez-vous la créer maintenant? (o/n): ');
      
      if (create.toLowerCase() === 'o' || create.toLowerCase() === 'oui') {
        try {
          await sequelize.query(`CREATE DATABASE ${dbName}`);
          console.log(`✅ Base de données '${dbName}' créée avec succès!\n`);
          await sequelize.close();
          return true;
        } catch (error) {
          console.error('❌ Erreur lors de la création:', error.message);
          console.log('\n💡 Créez-la manuellement avec:');
          console.log(`   psql -U postgres`);
          console.log(`   CREATE DATABASE ${dbName};\n`);
          await sequelize.close();
          return false;
        }
      }
      await sequelize.close();
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    await sequelize.close();
    return false;
  }
}

async function checkEnvFile() {
  console.log('🔍 Vérification du fichier .env...\n');
  
  const envPath = path.join(__dirname, '.env');
  
  if (!fs.existsSync(envPath)) {
    console.log('⚠️  Le fichier .env n\'existe pas.\n');
    const create = await question('Voulez-vous le créer depuis env.example? (o/n): ');
    
    if (create.toLowerCase() === 'o' || create.toLowerCase() === 'oui') {
      const examplePath = path.join(__dirname, 'env.example');
      if (fs.existsSync(examplePath)) {
        fs.copyFileSync(examplePath, envPath);
        console.log('✅ Fichier .env créé.\n');
        return true;
      } else {
        console.log('❌ Le fichier env.example n\'existe pas.\n');
        return false;
      }
    }
    return false;
  }
  
  console.log('✅ Le fichier .env existe.\n');
  
  // Vérifier les variables importantes
  require('dotenv').config({ path: envPath });
  
  const requiredVars = ['DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  const missing = requiredVars.filter(v => !process.env[v] || process.env[v] === 'password');
  
  if (missing.length > 0) {
    console.log('⚠️  Variables manquantes ou non configurées dans .env:\n');
    missing.forEach(v => console.log(`   - ${v}`));
    console.log('\n💡 Éditez le fichier .env et configurez ces variables.\n');
    return false;
  }
  
  // Vérifier les clés JWT
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-super-secret-jwt-key-here') {
    console.log('⚠️  La clé JWT_SECRET n\'est pas configurée.\n');
    const generate = await question('Voulez-vous générer une clé sécurisée? (o/n): ');
    
    if (generate.toLowerCase() === 'o' || generate.toLowerCase() === 'oui') {
      const newSecret = generateSecretKey();
      let envContent = fs.readFileSync(envPath, 'utf8');
      envContent = envContent.replace(
        /JWT_SECRET=.*/,
        `JWT_SECRET=${newSecret}`
      );
      
      if (!envContent.includes('JWT_REFRESH_SECRET') || envContent.includes('your-super-secret-refresh-key-here')) {
        const refreshSecret = generateSecretKey();
        envContent = envContent.replace(
          /JWT_REFRESH_SECRET=.*/,
          `JWT_REFRESH_SECRET=${refreshSecret}`
        );
      }
      
      fs.writeFileSync(envPath, envContent);
      console.log('✅ Clés JWT générées et sauvegardées dans .env\n');
    }
  }
  
  return true;
}

async function main() {
  console.log('\n🚀 Configuration du Mode Production\n');
  console.log('=' .repeat(50));
  
  // 1. Vérifier le fichier .env
  const envOk = await checkEnvFile();
  if (!envOk) {
    console.log('❌ Configuration du fichier .env incomplète.\n');
    rl.close();
    process.exit(1);
  }
  
  // Recharger .env après modifications
  require('dotenv').config();
  
  // 2. Vérifier PostgreSQL
  const pgOk = await checkPostgreSQL();
  if (!pgOk) {
    console.log('❌ PostgreSQL n\'est pas accessible.\n');
    rl.close();
    process.exit(1);
  }
  
  // 3. Vérifier/Créer la base de données
  const dbOk = await checkDatabase();
  if (!dbOk) {
    console.log('❌ La base de données n\'est pas prête.\n');
    rl.close();
    process.exit(1);
  }
  
  // 4. Test de connexion finale
  console.log('🔍 Test de connexion finale...\n');
  const sequelize = new Sequelize(
    process.env.DB_NAME || 'student_finance_tracker',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
    }
  );
  
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données réussie!\n');
    await sequelize.close();
    
    console.log('=' .repeat(50));
    console.log('\n✅ Configuration terminée avec succès!\n');
    console.log('📝 Prochaines étapes:');
    console.log('   1. Démarrez le serveur: npm start');
    console.log('   2. Les tables seront créées automatiquement');
    console.log('   3. Testez l\'inscription d\'un utilisateur\n');
    
  } catch (error) {
    console.error('❌ Erreur lors du test final:', error.message);
    console.log('\n💡 Vérifiez vos identifiants dans .env\n');
  }
  
  rl.close();
}

main().catch(error => {
  console.error('❌ Erreur:', error);
  rl.close();
  process.exit(1);
});

