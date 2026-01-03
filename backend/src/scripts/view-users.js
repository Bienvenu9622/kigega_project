/**
 * Script pour visualiser les utilisateurs inscrits
 * Usage: node backend/src/scripts/view-users.js
 */

require('dotenv').config();
const { sequelize, User } = require('../models');

async function viewUsers() {
  try {
    // Connexion à la base de données
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données établie\n');

    // Récupérer tous les utilisateurs
    const users = await User.findAll({
      attributes: [
        'id',
        'email',
        'firstName',
        'lastName',
        'phoneNumber',
        'whatsappNumber',
        'isActive',
        'lastLogin',
        'emailVerified',
        'createdAt',
        'updatedAt'
      ],
      order: [['createdAt', 'DESC']]
    });

    if (users.length === 0) {
      console.log('📭 Aucun utilisateur trouvé dans la base de données\n');
      return;
    }

    // Afficher les statistiques
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive).length;
    const verifiedUsers = users.filter(u => u.emailVerified).length;
    const recentUsers = users.filter(u => {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return new Date(u.createdAt) >= thirtyDaysAgo;
    }).length;

    console.log('📊 STATISTIQUES DES UTILISATEURS');
    console.log('═'.repeat(50));
    console.log(`Total d'utilisateurs: ${totalUsers}`);
    console.log(`Utilisateurs actifs: ${activeUsers}`);
    console.log(`Utilisateurs vérifiés: ${verifiedUsers}`);
    console.log(`Nouveaux utilisateurs (30 jours): ${recentUsers}`);
    console.log(`Utilisateurs inactifs: ${totalUsers - activeUsers}`);
    console.log(`Utilisateurs non vérifiés: ${totalUsers - verifiedUsers}`);
    console.log('═'.repeat(50));
    console.log('');

    // Afficher la liste des utilisateurs
    console.log('👥 LISTE DES UTILISATEURS');
    console.log('═'.repeat(50));
    
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.firstName} ${user.lastName}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🆔 ID: ${user.id}`);
      if (user.phoneNumber) {
        console.log(`   📱 Téléphone: ${user.phoneNumber}`);
      }
      if (user.whatsappNumber) {
        console.log(`   💬 WhatsApp: ${user.whatsappNumber}`);
      }
      console.log(`   ✅ Actif: ${user.isActive ? 'Oui' : 'Non'}`);
      console.log(`   ✉️  Email vérifié: ${user.emailVerified ? 'Oui' : 'Non'}`);
      if (user.lastLogin) {
        console.log(`   🕐 Dernière connexion: ${new Date(user.lastLogin).toLocaleString('fr-FR')}`);
      } else {
        console.log(`   🕐 Dernière connexion: Jamais`);
      }
      console.log(`   📅 Inscrit le: ${new Date(user.createdAt).toLocaleString('fr-FR')}`);
      console.log(`   🔄 Modifié le: ${new Date(user.updatedAt).toLocaleString('fr-FR')}`);
    });

    console.log('\n' + '═'.repeat(50));
    console.log(`\n✅ ${totalUsers} utilisateur(s) trouvé(s)\n`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    if (error.name === 'SequelizeConnectionError') {
      console.error('\n💡 Vérifiez que:');
      console.error('   1. PostgreSQL est démarré');
      console.error('   2. Les variables d\'environnement sont correctement configurées');
      console.error('   3. La base de données existe');
    }
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Exécuter le script
viewUsers();

