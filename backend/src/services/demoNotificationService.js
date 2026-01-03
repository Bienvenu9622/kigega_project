const cron = require('node-cron');
const moment = require('moment-timezone');
const { whatsappService } = require('./whatsappService');
const { emailService } = require('./emailService');

class DemoNotificationService {
  constructor(users, expenses) {
    this.users = users; // Référence aux utilisateurs en mémoire
    this.expenses = expenses; // Référence aux dépenses en mémoire
    this.jobs = new Map();
    this.isInitialized = false;
  }

  // Mettre à jour les références (nécessaire car les arrays sont modifiés)
  updateReferences(users, expenses, internalMessages = null) {
    this.users = users;
    this.expenses = expenses;
    if (internalMessages) {
      this.internalMessages = internalMessages;
    }
  }

  // Méthode pour créer un message interne
  async createInternalMessage(userId, type, title, weeklyTotal, startDate, endDate, expenses = []) {
    if (!this.internalMessages) {
      console.warn('[Démo] Messages internes non disponibles');
      return;
    }

    const message = {
      id: (this.internalMessages.length + 1).toString(),
      userId: String(userId),
      type: type || 'weekly_report',
      title: title || 'Rapport hebdomadaire',
      content: this.formatWeeklyReportContent(weeklyTotal, startDate, endDate, expenses),
      isRead: false,
      readAt: null,
      metadata: {
        weeklyTotal,
        startDate,
        endDate,
        expenseCount: expenses.length
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.internalMessages.push(message);
    console.log(`✅ [Démo] Message interne créé pour l'utilisateur ${userId}`);
    return message;
  }

  // Formater le contenu du rapport hebdomadaire
  formatWeeklyReportContent(weeklyTotal, startDate, endDate, expenses = []) {
    const expensesList = expenses.slice(0, 10).map(exp => {
      const category = exp.category || exp.categoryName || 'Autre';
      const amount = parseFloat(exp.amount || 0).toFixed(2);
      const description = exp.description || 'Sans description';
      return `• ${category}: ${amount}€ - ${description}`;
    }).join('\n');

    return `
📊 Résumé de vos dépenses de la semaine

📅 Période: ${startDate} au ${endDate}
💰 Total des dépenses: ${weeklyTotal.toFixed(2)}€
📝 Nombre de transactions: ${expenses.length}

${expenses.length > 0 ? `\nDétails des dépenses:\n${expensesList}` : '\nAucune dépense enregistrée cette semaine.'}

💡 Continuez à bien gérer votre budget !
    `.trim();
  }

  initialize() {
    if (this.isInitialized) {
      console.log('⚠️ Demo Notification Service: Déjà initialisé');
      return;
    }

    try {
      // Initialiser les services
      whatsappService.initialize().catch(() => {
        console.log('⚠️ WhatsApp Service non disponible en mode démo');
      });
      
      emailService.initialize().catch(() => {
        console.log('⚠️ Email Service non disponible en mode démo');
      });

      // Tâche quotidienne - 20h00 par défaut (WhatsApp)
      this.scheduleDailyNotifications();
      
      // Tâche hebdomadaire - Dimanche à 20h00 (Email)
      this.scheduleWeeklyNotifications();

      this.isInitialized = true;
      console.log('✅ Demo Notification Service: Tâches programmées initialisées');
    } catch (error) {
      console.error('❌ Demo Notification Service: Erreur lors de l\'initialisation:', error);
    }
  }

  scheduleDailyNotifications() {
    // Exécuter tous les jours à 20h00
    const job = cron.schedule('0 20 * * *', async () => {
      console.log('📅 [Démo] Exécution des notifications quotidiennes (WhatsApp)...');
      await this.sendDailyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('daily', job);
    console.log('📅 [Démo] Notification quotidienne (WhatsApp) programmée à 20h00');
  }

  scheduleWeeklyNotifications() {
    // Exécuter tous les dimanches à 20h00
    const job = cron.schedule('0 20 * * 0', async () => {
      console.log('📅 [Démo] Exécution des notifications hebdomadaires (Email)...');
      await this.sendWeeklyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('weekly', job);
    console.log('📅 [Démo] Notification hebdomadaire (Email) programmée le dimanche à 20h00');
  }

  async sendDailyNotifications() {
    try {
      const today = moment().startOf('day').format('YYYY-MM-DD');
      const tomorrow = moment().add(1, 'day').startOf('day').format('YYYY-MM-DD');

      for (const user of this.users) {
        try {
          // Filtrer les dépenses du jour pour cet utilisateur
          const dailyExpenses = this.expenses.filter(expense => {
            return String(expense.userId) === String(user.id) &&
                   expense.date >= today &&
                   expense.date < tomorrow;
          });

          const dailyTotal = dailyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

          // Envoyer par WhatsApp si le numéro est configuré et le service initialisé
          if (user.whatsappNumber && whatsappService.isInitialized) {
            try {
              await whatsappService.sendDailyNotification(user, dailyTotal, dailyExpenses);
              console.log(`✅ [Démo] Notification quotidienne WhatsApp envoyée à ${user.email || user.firstName}`);
            } catch (error) {
              console.error(`❌ [Démo] Erreur WhatsApp pour ${user.email || user.firstName}:`, error.message);
            }
          } else {
            console.log(`⚠️ [Démo] Numéro WhatsApp non configuré ou service non disponible pour ${user.email || user.firstName}`);
          }
        } catch (error) {
          console.error(`❌ [Démo] Erreur lors de l'envoi de la notification quotidienne à ${user.email || user.firstName}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ [Démo] Erreur lors de l\'envoi des notifications quotidiennes:', error);
    }
  }

  async sendWeeklyNotifications() {
    try {
      const startOfWeek = moment().startOf('week'); // Dimanche
      const endOfWeek = moment().endOf('week'); // Samedi
      const startDate = startOfWeek.format('YYYY-MM-DD');
      const endDate = endOfWeek.format('YYYY-MM-DD');

      for (const user of this.users) {
        try {
          // Filtrer les dépenses de la semaine pour cet utilisateur
          const weeklyExpenses = this.expenses.filter(expense => {
            return String(expense.userId) === String(user.id) &&
                   expense.date >= startDate &&
                   expense.date <= endDate;
          });

          const weeklyTotal = weeklyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

          // Créer un message interne avec le rapport hebdomadaire
          if (this.internalMessages) {
            try {
              await this.createInternalMessage(
                user.id,
                'weekly_report',
                `📊 Rapport hebdomadaire - ${startOfWeek.format('DD/MM/YYYY')} au ${endOfWeek.format('DD/MM/YYYY')}`,
                weeklyTotal,
                startOfWeek.format('DD/MM/YYYY'),
                endOfWeek.format('DD/MM/YYYY'),
                weeklyExpenses
              );
              console.log(`✅ [Démo] Message interne hebdomadaire créé pour ${user.email || user.firstName}`);
            } catch (error) {
              console.error(`❌ [Démo] Erreur création message interne pour ${user.email || user.firstName}:`, error.message);
            }
          }

          // Envoyer par email si l'email est configuré et le service initialisé
          if (user.email && emailService.isInitialized) {
            try {
              await emailService.sendWeeklyNotification(
                user,
                weeklyTotal,
                startOfWeek.format('DD/MM/YYYY'),
                endOfWeek.format('DD/MM/YYYY')
              );
              console.log(`✅ [Démo] Notification hebdomadaire email envoyée à ${user.email}`);
            } catch (error) {
              console.error(`❌ [Démo] Erreur email pour ${user.email}:`, error.message);
            }
          } else {
            console.log(`⚠️ [Démo] Email non configuré ou service email non disponible pour ${user.email || user.firstName}`);
          }
        } catch (error) {
          console.error(`❌ [Démo] Erreur lors de l'envoi de la notification hebdomadaire à ${user.email || user.firstName}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ [Démo] Erreur lors de l\'envoi des notifications hebdomadaires:', error);
    }
  }

  stopAllJobs() {
    this.jobs.forEach((job, name) => {
      job.stop();
      console.log(`🛑 [Démo] Tâche ${name} arrêtée`);
    });
    this.jobs.clear();
    this.isInitialized = false;
  }

  getJobStatus() {
    const status = {};
    this.jobs.forEach((job, name) => {
      status[name] = {
        running: job.running,
        scheduled: job.scheduled
      };
    });
    return status;
  }
}

module.exports = DemoNotificationService;

