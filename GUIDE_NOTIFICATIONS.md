# 📬 Guide des Notifications - Student Finance Tracker

## 📋 Vue d'ensemble

Le système de notifications envoie automatiquement :
- **Quotidiennement** : Résumé des dépenses du jour par **WhatsApp**
- **Hebdomadairement** : Résumé des dépenses de la semaine par **Email**

## 🔧 Configuration

### 1. Configuration WhatsApp

Pour activer les notifications WhatsApp, configurez dans `.env` :

```env
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_ACCESS_TOKEN=votre_token_d_acces
WHATSAPP_PHONE_NUMBER_ID=votre_phone_number_id
WHATSAPP_VERIFY_TOKEN=votre_verify_token
```

**Comment obtenir ces informations :**
1. Créez un compte Facebook Business
2. Configurez WhatsApp Business API
3. Obtenez votre token d'accès et l'ID du numéro de téléphone

### 2. Configuration Email

Pour activer les notifications email, configurez dans `.env` :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASSWORD=votre_mot_de_passe_application
FROM_EMAIL=votre_email@gmail.com
FROM_NAME=Student Finance Tracker
```

**Pour Gmail :**
1. Activez l'authentification à deux facteurs
2. Générez un mot de passe d'application
3. Utilisez ce mot de passe dans `SMTP_PASSWORD`

**Pour d'autres fournisseurs :**
- **Outlook/Hotmail** : `smtp-mail.outlook.com`, port 587
- **Yahoo** : `smtp.mail.yahoo.com`, port 587
- **Autres** : Consultez la documentation de votre fournisseur

## ⏰ Programmation

### Notifications Quotidiennes (WhatsApp)
- **Fréquence** : Tous les jours
- **Heure** : 20h00 (configurable)
- **Canal** : WhatsApp
- **Contenu** :
  - Total des dépenses du jour
  - Détails des dépenses (jusqu'à 5)
  - Message d'encouragement

### Notifications Hebdomadaires (Email)
- **Fréquence** : Tous les dimanches
- **Heure** : 20h00 (configurable)
- **Canal** : Email
- **Contenu** :
  - Total des dépenses de la semaine
  - Période couverte (dimanche au samedi)
  - Lien vers l'application
  - Design HTML professionnel

## 👤 Configuration Utilisateur

### Pour recevoir les notifications WhatsApp

L'utilisateur doit avoir :
1. Un numéro WhatsApp configuré dans son profil
2. Les notifications quotidiennes activées
3. Le numéro au format international (ex: +33123456789)

### Pour recevoir les notifications Email

L'utilisateur doit avoir :
1. Une adresse email valide dans son profil
2. Les notifications mensuelles activées (utilisées comme proxy pour hebdomadaire)
3. Le service email configuré et initialisé

## 🧪 Mode Démo

En mode démo (`demo-server-secure.js`), les notifications fonctionnent avec les données en mémoire :

- Les notifications sont programmées automatiquement
- Elles utilisent les données des arrays `users` et `expenses`
- Les services WhatsApp et Email doivent être configurés pour fonctionner

### Test en Mode Démo

1. **Vérifier la configuration** :
   ```bash
   # Vérifier que les variables d'environnement sont définies
   cat .env | grep -E "WHATSAPP|SMTP"
   ```

2. **Démarrer le serveur** :
   ```bash
   npm run demo:secure
   ```

3. **Vérifier les logs** :
   - Les notifications sont programmées au démarrage
   - Les erreurs sont loggées si les services ne sont pas configurés

## 📊 Structure des Messages

### Message WhatsApp Quotidien

```
Bonjour [Prénom] ! 💰

📊 Résumé de vos dépenses du jour:
Total: [Montant]€

Détails:
• [Catégorie]: [Montant]€
• [Catégorie]: [Montant]€
...

Continuez à bien gérer votre budget ! 📊
```

### Email Hebdomadaire

L'email contient :
- Un en-tête avec le nom de l'utilisateur
- Le total des dépenses de la semaine
- La période couverte (dimanche au samedi)
- Un design HTML professionnel
- Un bouton pour accéder à l'application
- Un pied de page avec les informations de l'application

## 🔍 Dépannage

### Les notifications WhatsApp ne sont pas envoyées

1. **Vérifier la configuration** :
   - Les variables d'environnement WhatsApp sont définies
   - Le token d'accès est valide
   - Le numéro de téléphone est au format international

2. **Vérifier les logs** :
   ```bash
   # Chercher les erreurs WhatsApp dans les logs
   grep -i "whatsapp" logs/app.log
   ```

3. **Tester manuellement** :
   ```javascript
   // Dans la console Node.js
   const { whatsappService } = require('./services/whatsappService');
   await whatsappService.initialize();
   await whatsappService.sendTestMessage('+33123456789');
   ```

### Les notifications Email ne sont pas envoyées

1. **Vérifier la configuration SMTP** :
   - Les variables d'environnement SMTP sont définies
   - Le mot de passe d'application est correct (pour Gmail)
   - Le port et l'hôte sont corrects

2. **Vérifier les logs** :
   ```bash
   # Chercher les erreurs email dans les logs
   grep -i "email\|smtp" logs/app.log
   ```

3. **Tester manuellement** :
   ```javascript
   // Dans la console Node.js
   const { emailService } = require('./services/emailService');
   await emailService.initialize();
   await emailService.sendTestEmail('test@example.com');
   ```

### Les notifications ne sont pas programmées

1. **Vérifier que le service est initialisé** :
   - Les logs au démarrage doivent indiquer "Tâches programmées initialisées"
   - Vérifier les fuseaux horaires (par défaut: Europe/Paris)

2. **Vérifier les cron jobs** :
   ```javascript
   // Dans la console Node.js
   const { cronService } = require('./services/cronService');
   console.log(cronService.getJobStatus());
   ```

## 📝 Personnalisation

### Changer l'heure des notifications

Modifiez les expressions cron dans `backend/src/services/cronService.js` :

```javascript
// Quotidien à 20h00
cron.schedule('0 20 * * *', ...)

// Hebdomadaire le dimanche à 20h00
cron.schedule('0 20 * * 0', ...)
```

**Format cron** : `minute heure jour mois jour-semaine`
- `0 20 * * *` = Tous les jours à 20h00
- `0 20 * * 0` = Tous les dimanches à 20h00
- `0 9 * * 1-5` = Du lundi au vendredi à 9h00

### Personnaliser les messages

Modifiez les fonctions dans :
- `backend/src/services/whatsappService.js` pour les messages WhatsApp
- `backend/src/services/emailService.js` pour les emails

## ✅ Vérification

Pour vérifier que tout fonctionne :

1. **Vérifier les services** :
   - WhatsApp Service initialisé ✅
   - Email Service initialisé ✅
   - Cron Service initialisé ✅

2. **Vérifier les utilisateurs** :
   - Numéro WhatsApp configuré ✅
   - Email configuré ✅
   - Notifications activées ✅

3. **Tester manuellement** :
   - Envoyer un message de test WhatsApp
   - Envoyer un email de test
   - Vérifier que les cron jobs sont programmés

## 📚 Ressources

- [Documentation WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Documentation Nodemailer](https://nodemailer.com/about/)
- [Documentation node-cron](https://github.com/node-cron/node-cron)
- [Cron Expression Generator](https://crontab.guru/)

