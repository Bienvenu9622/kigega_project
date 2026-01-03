const cron = require('node-cron');
const { Expense, NotificationSettings } = require('../models');
const { whatsappService } = require('./whatsappService');
const { emailService } = require('./emailService');
const moment = require('moment-timezone');

class CronService {
  constructor() {
    this.jobs = new Map();
    this.isInitialized = false;
  }

  initialize() {
    if (this.isInitialized) {
      console.log('⚠️ Cron Service: Déjà initialisé');
      return;
    }

    try {
      // Tâche quotidienne - 20h00 par défaut (WhatsApp)
      this.scheduleDailyNotifications();
      
      // Tâche hebdomadaire - Dimanche à 20h00 (Email)
      this.scheduleWeeklyNotifications();
      
      // Tâche mensuelle - 1er du mois à 20h00
      this.scheduleMonthlyNotifications();
      
      // Tâche annuelle - 1er janvier à 20h00
      this.scheduleYearlyNotifications();
      
      // Vérification des alertes de budget - toutes les heures
      this.scheduleBudgetAlerts();

      this.isInitialized = true;
      console.log('✅ Cron Service: Tâches programmées initialisées');
    } catch (error) {
      console.error('❌ Cron Service: Erreur lors de l\'initialisation:', error);
    }
  }

  scheduleDailyNotifications() {
    // Exécuter tous les jours à 20h00
    const job = cron.schedule('0 20 * * *', async () => {
      console.log('📅 Exécution des notifications quotidiennes (WhatsApp)...');
      await this.sendDailyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('daily', job);
    console.log('📅 Notification quotidienne (WhatsApp) programmée à 20h00');
  }

  scheduleWeeklyNotifications() {
    // Exécuter tous les dimanches à 20h00
    const job = cron.schedule('0 20 * * 0', async () => {
      console.log('📅 Exécution des notifications hebdomadaires (Email)...');
      await this.sendWeeklyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('weekly', job);
    console.log('📅 Notification hebdomadaire (Email) programmée le dimanche à 20h00');
  }

  scheduleMonthlyNotifications() {
    // Exécuter le 1er de chaque mois à 20h00
    const job = cron.schedule('0 20 1 * *', async () => {
      console.log('📅 Exécution des notifications mensuelles...');
      await this.sendMonthlyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('monthly', job);
    console.log('📅 Notification mensuelle programmée le 1er de chaque mois à 20h00');
  }

  scheduleYearlyNotifications() {
    // Exécuter le 1er janvier à 20h00
    const job = cron.schedule('0 20 1 1 *', async () => {
      console.log('📅 Exécution des notifications annuelles...');
      await this.sendYearlyNotifications();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('yearly', job);
    console.log('📅 Notification annuelle programmée le 1er janvier à 20h00');
  }

  scheduleBudgetAlerts() {
    // Vérifier les alertes de budget toutes les heures
    const job = cron.schedule('0 * * * *', async () => {
      console.log('📅 Vérification des alertes de budget...');
      await this.checkBudgetAlerts();
    }, {
      scheduled: true,
      timezone: 'Europe/Paris'
    });

    this.jobs.set('budget_alerts', job);
    console.log('📅 Vérification des alertes de budget programmée toutes les heures');
  }

  async sendDailyNotifications() {
    try {
      const users = await NotificationSettings.getUsersForDailyNotification();
      
      for (const settings of users) {
        if (!settings.canSendDailyNotification()) {
          continue;
        }

        try {
          const user = settings.user;
          const today = moment().startOf('day');
          const tomorrow = moment().add(1, 'day').startOf('day');

          const dailyExpenses = await Expense.findAll({
            where: {
              userId: user.id,
              date: {
                [require('sequelize').Op.between]: [today.toDate(), tomorrow.toDate()]
              },
              isDeleted: false
            }
          });

          const dailyTotal = dailyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

          // Envoyer par WhatsApp si le numéro est configuré
          if (settings.whatsappNumber) {
            try {
              await whatsappService.sendDailyNotification(user, dailyTotal, dailyExpenses);
              await settings.updateLastNotification('daily');
              console.log(`✅ Notification quotidienne WhatsApp envoyée à ${user.email}`);
            } catch (error) {
              console.error(`❌ Erreur WhatsApp pour ${user.email}:`, error.message);
            }
          } else {
            console.log(`⚠️ Numéro WhatsApp non configuré pour ${user.email}`);
          }
        } catch (error) {
          console.error(`❌ Erreur lors de l'envoi de la notification quotidienne à ${settings.user?.email}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des notifications quotidiennes:', error);
    }
  }

  async sendWeeklyNotifications() {
    try {
      // Récupérer tous les utilisateurs actifs avec notifications activées
      const users = await NotificationSettings.findAll({
        where: {
          isActive: true,
          monthlyNotifications: true // Utiliser monthlyNotifications comme proxy pour weekly
        },
        include: [
          {
            model: require('../models').User,
            as: 'user',
            required: true,
            where: {
              isActive: true
            }
          }
        ]
      });

      const startOfWeek = moment().startOf('week'); // Dimanche
      const endOfWeek = moment().endOf('week'); // Samedi

      for (const settings of users) {
        try {
          const user = settings.user;
          
          // Récupérer les dépenses de la semaine
          const weeklyExpenses = await Expense.findAll({
            where: {
              userId: user.id,
              date: {
                [require('sequelize').Op.between]: [startOfWeek.toDate(), endOfWeek.toDate()]
              },
              isDeleted: false
            },
            order: [['date', 'DESC']]
          });

          const weeklyTotal = weeklyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

          // Envoyer par email
          if (user.email && emailService.isInitialized) {
            try {
              await emailService.sendWeeklyNotification(
                user,
                weeklyTotal,
                startOfWeek.format('DD/MM/YYYY'),
                endOfWeek.format('DD/MM/YYYY')
              );
              console.log(`✅ Notification hebdomadaire email envoyée à ${user.email}`);
            } catch (error) {
              console.error(`❌ Erreur email pour ${user.email}:`, error.message);
            }
          } else {
            console.log(`⚠️ Email non configuré ou service email non initialisé pour ${user.email}`);
          }
        } catch (error) {
          console.error(`❌ Erreur lors de l'envoi de la notification hebdomadaire à ${settings.user?.email}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des notifications hebdomadaires:', error);
    }
  }

  async sendMonthlyNotifications() {
    try {
      const users = await NotificationSettings.getUsersForMonthlyNotification();
      
      for (const settings of users) {
        if (!settings.canSendMonthlyNotification()) {
          continue;
        }

        try {
          const user = settings.user;
          const startOfMonth = moment().startOf('month');
          const endOfMonth = moment().endOf('month');

          const monthlyExpenses = await Expense.findAll({
            where: {
              userId: user.id,
              date: {
                [require('sequelize').Op.between]: [startOfMonth.toDate(), endOfMonth.toDate()]
              },
              isDeleted: false
            }
          });

          const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
          
          // Calculer le budget restant (simplifié pour l'exemple)
          const budgetRemaining = 1000 - monthlyTotal; // Budget fictif de 1000€

          await whatsappService.sendMonthlyNotification(user, monthlyTotal, budgetRemaining);
          await settings.updateLastNotification('monthly');

          console.log(`✅ Notification mensuelle envoyée à ${user.email}`);
        } catch (error) {
          console.error(`❌ Erreur lors de l'envoi de la notification mensuelle à ${settings.user?.email}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des notifications mensuelles:', error);
    }
  }

  async sendYearlyNotifications() {
    try {
      const users = await NotificationSettings.getUsersForYearlyNotification();
      
      for (const settings of users) {
        if (!settings.canSendYearlyNotification()) {
          continue;
        }

        try {
          const user = settings.user;
          const startOfYear = moment().startOf('year');
          const endOfYear = moment().endOf('year');

          const yearlyExpenses = await Expense.findAll({
            where: {
              userId: user.id,
              date: {
                [require('sequelize').Op.between]: [startOfYear.toDate(), endOfYear.toDate()]
              },
              isDeleted: false
            }
          });

          const yearlyTotal = yearlyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

          await whatsappService.sendYearlyNotification(user, yearlyTotal);
          await settings.updateLastNotification('yearly');

          console.log(`✅ Notification annuelle envoyée à ${user.email}`);
        } catch (error) {
          console.error(`❌ Erreur lors de l'envoi de la notification annuelle à ${settings.user?.email}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des notifications annuelles:', error);
    }
  }

  async checkBudgetAlerts() {
    try {
      const users = await NotificationSettings.findAll({
        where: {
          isActive: true,
          budgetAlerts: true,
          whatsappNumber: {
            [require('sequelize').Op.ne]: null
          }
        },
        include: [
          {
            model: require('../models').User,
            as: 'user',
            required: true
          }
        ]
      });

      for (const settings of users) {
        if (!settings.canSendBudgetAlert()) {
          continue;
        }

        try {
          const user = settings.user;
          const startOfMonth = moment().startOf('month');
          const endOfMonth = moment().endOf('month');

          // Vérifier les budgets (simplifié pour l'exemple)
          const monthlyExpenses = await Expense.findAll({
            where: {
              userId: user.id,
              date: {
                [require('sequelize').Op.between]: [startOfMonth.toDate(), endOfMonth.toDate()]
              },
              isDeleted: false
            }
          });

          const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
          const budgetLimit = 1000; // Budget fictif
          const percentage = (monthlyTotal / budgetLimit) * 100;

          if (percentage >= settings.budgetAlertThreshold) {
            await whatsappService.sendBudgetAlert(user, 'Général', monthlyTotal, budgetLimit, percentage);
            await settings.updateLastNotification('budget_alert');

            console.log(`⚠️ Alerte de budget envoyée à ${user.email}`);
          }
        } catch (error) {
          console.error(`❌ Erreur lors de la vérification de l'alerte de budget pour ${settings.user?.email}:`, error.message);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors de la vérification des alertes de budget:', error);
    }
  }

  stopAllJobs() {
    this.jobs.forEach((job, name) => {
      job.stop();
      console.log(`🛑 Tâche ${name} arrêtée`);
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

// Instance singleton
const cronService = new CronService();

// Fonction d'initialisation
const initializeCronJobs = () => {
  cronService.initialize();
};

module.exports = {
  cronService,
  initializeCronJobs
};













