const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.apiUrl = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';
    this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    this.isInitialized = false;
  }

  async initialize() {
    try {
      if (!this.accessToken || !this.phoneNumberId) {
        console.log('⚠️ WhatsApp Service: Tokens non configurés, service désactivé');
        return false;
      }

      // Vérifier la connexion à l'API WhatsApp
      const response = await axios.get(`${this.apiUrl}/${this.phoneNumberId}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`
        }
      });

      if (response.status === 200) {
        this.isInitialized = true;
        console.log('✅ WhatsApp Service: Initialisé avec succès');
        return true;
      }
    } catch (error) {
      console.error('❌ WhatsApp Service: Erreur lors de l\'initialisation:', error.message);
      return false;
    }
  }

  async sendMessage(phoneNumber, message) {
    if (!this.isInitialized) {
      throw new Error('WhatsApp Service non initialisé');
    }

    try {
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phoneNumber,
          type: 'text',
          text: {
            body: message
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id
      };
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi du message WhatsApp:', error.response?.data || error.message);
      throw new Error(`Erreur lors de l'envoi du message: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  async sendTemplateMessage(phoneNumber, templateName, languageCode = 'fr', components = []) {
    if (!this.isInitialized) {
      throw new Error('WhatsApp Service non initialisé');
    }

    try {
      const response = await axios.post(
        `${this.apiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phoneNumber,
          type: 'template',
          template: {
            name: templateName,
            language: {
              code: languageCode
            },
            components: components
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id
      };
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi du template WhatsApp:', error.response?.data || error.message);
      throw new Error(`Erreur lors de l'envoi du template: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  async sendDailyNotification(user, dailyTotal, dailyExpenses = []) {
    let message = `Bonjour ${user.firstName} ! 💰\n\n`;
    message += `📊 Résumé de vos dépenses du jour:\n`;
    message += `Total: ${dailyTotal.toFixed(2)}€\n\n`;
    
    if (dailyExpenses.length > 0) {
      message += `Détails:\n`;
      dailyExpenses.slice(0, 5).forEach(expense => {
        message += `• ${expense.category}: ${parseFloat(expense.amount).toFixed(2)}€\n`;
      });
      if (dailyExpenses.length > 5) {
        message += `... et ${dailyExpenses.length - 5} autre(s) dépense(s)\n`;
      }
      message += `\n`;
    }
    
    message += `Continuez à bien gérer votre budget ! 📊`;
    
    // Utiliser le numéro WhatsApp depuis NotificationSettings si disponible
    const phoneNumber = user.whatsappNumber || user.phoneNumber;
    if (!phoneNumber) {
      throw new Error('Numéro WhatsApp non configuré pour cet utilisateur');
    }
    
    return await this.sendMessage(phoneNumber, message);
  }

  async sendMonthlyNotification(user, monthlyTotal, budgetRemaining) {
    let message = `Résumé mensuel - ${user.firstName} 📊\n\n`;
    message += `Total dépensé ce mois: ${monthlyTotal.toFixed(2)}€\n`;
    
    if (budgetRemaining >= 0) {
      message += `Budget restant: ${budgetRemaining.toFixed(2)}€ ✅`;
    } else {
      message += `Budget dépassé de: ${Math.abs(budgetRemaining).toFixed(2)}€ ⚠️`;
    }
    
    return await this.sendMessage(user.whatsappNumber, message);
  }

  async sendYearlyNotification(user, yearlyTotal) {
    const message = `Résumé annuel - ${user.firstName} 📈\n\nTotal dépensé cette année: ${yearlyTotal.toFixed(2)}€\n\nMerci d'avoir utilisé Student Finance Tracker ! 🎓`;
    
    return await this.sendMessage(user.whatsappNumber, message);
  }

  async sendBudgetAlert(user, category, spent, budget, percentage) {
    const message = `⚠️ Alerte Budget - ${user.firstName}\n\nVous avez dépensé ${percentage.toFixed(0)}% de votre budget ${category} (${spent.toFixed(2)}€/${budget.toFixed(2)}€).\n\nAttention à vos dépenses ! 💸`;
    
    return await this.sendMessage(user.whatsappNumber, message);
  }

  async sendTestMessage(phoneNumber) {
    const message = `Test de notification depuis Student Finance Tracker! 📱💰\n\nSi vous recevez ce message, les notifications WhatsApp sont correctement configurées.`;
    
    return await this.sendMessage(phoneNumber, message);
  }

  formatPhoneNumber(phoneNumber) {
    // Supprimer tous les espaces et caractères non numériques sauf +
    let formatted = phoneNumber.replace(/[^\d+]/g, '');
    
    // Si le numéro commence par 0, le remplacer par +33
    if (formatted.startsWith('0')) {
      formatted = '+33' + formatted.substring(1);
    }
    
    // Si le numéro ne commence pas par +, ajouter +
    if (!formatted.startsWith('+')) {
      formatted = '+' + formatted;
    }
    
    return formatted;
  }

  validatePhoneNumber(phoneNumber) {
    const formatted = this.formatPhoneNumber(phoneNumber);
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(formatted);
  }
}

// Instance singleton
const whatsappService = new WhatsAppService();

// Fonction d'initialisation
const initializeWhatsAppService = async () => {
  return await whatsappService.initialize();
};

module.exports = {
  whatsappService,
  initializeWhatsAppService
};













