/**
 * Script pour visualiser les utilisateurs en mode démo
 * Usage: node backend/src/scripts/view-users-demo.js
 */

// Simuler les données du serveur démo
const users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    phoneNumber: '+33123456789',
    whatsappNumber: '+33123456789',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

function viewDemoUsers() {
  console.log('📊 STATISTIQUES DES UTILISATEURS (MODE DÉMO)');
  console.log('═'.repeat(50));
  console.log(`Total d'utilisateurs: ${users.length}`);
  console.log('═'.repeat(50));
  console.log('');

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
    console.log(`   📅 Créé le: ${user.createdAt.toLocaleString('fr-FR')}`);
    console.log(`   🔄 Modifié le: ${user.updatedAt.toLocaleString('fr-FR')}`);
  });

  console.log('\n' + '═'.repeat(50));
  console.log(`\n✅ ${users.length} utilisateur(s) trouvé(s)\n`);
  console.log('💡 Note: En mode démo, les utilisateurs sont stockés en mémoire.');
  console.log('   Les nouvelles inscriptions ne sont pas persistées.\n');
}

viewDemoUsers();

