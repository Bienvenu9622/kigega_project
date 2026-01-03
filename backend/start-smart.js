/**
 * Script de démarrage intelligent
 * Détecte automatiquement si PostgreSQL est disponible
 * Sinon, utilise le mode démo
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkPostgreSQL() {
  try {
    // Vérifier si les variables d'environnement sont configurées
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'student_finance_tracker',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD
    };

    // Si pas de mot de passe configuré, probablement pas de DB
    if (!dbConfig.password) {
      return { available: false, reason: 'Pas de configuration DB dans .env' };
    }

    // Essayer de se connecter avec psql (si disponible)
    try {
      const testCommand = `psql -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.user} -d ${dbConfig.database} -c "SELECT 1;" 2>&1`;
      execSync(testCommand, { 
        env: { ...process.env, PGPASSWORD: dbConfig.password },
        stdio: 'pipe',
        timeout: 5000
      });
      return { available: true, config: dbConfig };
    } catch (error) {
      // psql n'est pas disponible, mais on peut quand même essayer avec Sequelize
      // Vérifier si le fichier .env existe et contient les infos DB
      const envPath = path.join(__dirname, '.env');
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        if (envContent.includes('DB_HOST') && envContent.includes('DB_PASSWORD')) {
          return { available: true, config: dbConfig, note: 'Configuration détectée, tentative de connexion...' };
        }
      }
      return { available: false, reason: 'PostgreSQL non accessible ou non configuré' };
    }
  } catch (error) {
    return { available: false, reason: 'Erreur lors de la vérification: ' + error.message };
  }
}

function startDemoMode() {
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('🚀 DÉMARRAGE EN MODE DÉMO (En Mémoire)', 'yellow');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  log('');
  log('ℹ️  Les données seront stockées en mémoire', 'yellow');
  log('⚠️  Les données seront perdues au redémarrage', 'yellow');
  log('');
  log('💡 Pour utiliser PostgreSQL:', 'cyan');
  log('   1. Installer PostgreSQL', 'white');
  log('   2. Créer la base de données', 'white');
  log('   3. Configurer backend/.env', 'white');
  log('   4. Relancer ce script', 'white');
  log('');
  log('📝 Démarrant le serveur démo...', 'blue');
  log('');
  
  // Démarrer le serveur démo
  require('./src/demo-server-secure.js');
}

function startProductionMode(dbInfo) {
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('🚀 DÉMARRAGE EN MODE PRODUCTION (PostgreSQL)', 'green');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  log('');
  log('✅ PostgreSQL détecté et configuré', 'green');
  log(`   Host: ${dbInfo.config.host}`, 'white');
  log(`   Database: ${dbInfo.config.database}`, 'white');
  log(`   User: ${dbInfo.config.user}`, 'white');
  log('');
  if (dbInfo.note) {
    log(`ℹ️  ${dbInfo.note}`, 'yellow');
    log('');
  }
  log('💾 Les données seront persistantes', 'green');
  log('👥 Support multi-utilisateurs', 'green');
  log('💾 Sauvegardes possibles', 'green');
  log('');
  log('📝 Démarrant le serveur de production...', 'blue');
  log('');
  
  // Démarrer le serveur de production
  require('./src/server.js');
}

// Fonction principale
function main() {
  log('\n🔍 Vérification de la configuration...', 'cyan');
  
  const dbCheck = checkPostgreSQL();
  
  if (dbCheck.available) {
    startProductionMode(dbCheck);
  } else {
    log(`\n⚠️  ${dbCheck.reason}`, 'yellow');
    startDemoMode();
  }
}

// Exécuter
main();

