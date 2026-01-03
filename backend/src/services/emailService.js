const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isInitialized = false;
  }

  async initialize() {
    try {
      // Vérifier si les variables d'environnement sont configurées
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
        console.log('⚠️ Email Service: Configuration SMTP non trouvée, service désactivé');
        console.log('   Pour activer, configurez SMTP_HOST, SMTP_USER, SMTP_PASSWORD dans .env');
        return false;
      }

      // Créer le transporteur email
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_PORT === '465', // true pour 465, false pour les autres ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD
        },
        tls: {
          rejectUnauthorized: false // Pour les certificats auto-signés en développement
        }
      });

      // Vérifier la connexion
      await this.transporter.verify();
      this.isInitialized = true;
      console.log('✅ Email Service: Initialisé avec succès');
      return true;
    } catch (error) {
      console.error('❌ Email Service: Erreur lors de l\'initialisation:', error.message);
      console.log('   Le service email est désactivé. Les notifications par email ne fonctionneront pas.');
      return false;
    }
  }

  async sendEmail(to, subject, html, text = null) {
    if (!this.isInitialized) {
      throw new Error('Email Service non initialisé');
    }

    try {
      const mailOptions = {
        from: `"${process.env.FROM_NAME || 'Student Finance Tracker'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: to,
        subject: subject,
        html: html,
        text: text || this.htmlToText(html)
      };

      const info = await this.transporter.sendMail(mailOptions);
      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de l\'email:', error.message);
      throw new Error(`Erreur lors de l'envoi de l'email: ${error.message}`);
    }
  }

  async sendWeeklyNotification(user, weeklyTotal, startDate, endDate) {
    const subject = `📊 Résumé hebdomadaire de vos dépenses - ${user.firstName}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .total-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .total-amount { font-size: 36px; font-weight: bold; color: #667eea; margin: 10px 0; }
          .period { color: #666; font-size: 14px; margin-top: 10px; }
          .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
          .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 Résumé Hebdomadaire</h1>
            <p>Bonjour ${user.firstName} ${user.lastName || ''} !</p>
          </div>
          <div class="content">
            <p>Voici le résumé de vos dépenses pour la semaine du <strong>${startDate}</strong> au <strong>${endDate}</strong> :</p>
            
            <div class="total-box">
              <div class="total-amount">${weeklyTotal.toFixed(2)}€</div>
              <div class="period">Total des dépenses de la semaine</div>
            </div>
            
            <p>Continuez à bien gérer votre budget ! 📊</p>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}" class="button">Voir mes dépenses</a>
            </div>
          </div>
          <div class="footer">
            <p>Student Finance Tracker - Gestion de vos finances étudiantes</p>
            <p>Cet email est envoyé automatiquement chaque semaine.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Bonjour ${user.firstName} !

Résumé hebdomadaire de vos dépenses
Du ${startDate} au ${endDate}

Total des dépenses de la semaine: ${weeklyTotal.toFixed(2)}€

Continuez à bien gérer votre budget !

Student Finance Tracker
    `;

    return await this.sendEmail(user.email, subject, html, text);
  }

  htmlToText(html) {
    // Conversion simple HTML vers texte
    return html
      .replace(/<style[^>]*>.*?<\/style>/gi, '')
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\n\s*\n/g, '\n')
      .trim();
  }

  async sendTestEmail(to) {
    const subject = 'Test de notification - Student Finance Tracker';
    const html = `
      <h1>Test de notification</h1>
      <p>Si vous recevez cet email, les notifications par email sont correctement configurées ! ✅</p>
    `;
    
    return await this.sendEmail(to, subject, html);
  }
}

// Instance singleton
const emailService = new EmailService();

// Fonction d'initialisation
const initializeEmailService = async () => {
  return await emailService.initialize();
};

module.exports = {
  emailService,
  initializeEmailService
};

