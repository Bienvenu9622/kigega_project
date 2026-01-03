# 📧 Pourquoi vous ne recevez pas l'email de récupération ?

## ⚠️ Situation Actuelle

**L'envoi d'email n'est PAS encore implémenté en mode démo.**

En mode développement, le système génère le token de réinitialisation mais ne l'envoie pas par email. C'est normal et prévu pour le développement.

---

## 💡 Comment Obtenir le Token en Mode Développement

### Méthode 1 : Vérifier les Logs du Serveur Backend

1. **Demandez une réinitialisation** sur http://localhost:3001/forgot-password
2. **Regardez le terminal où tourne le serveur backend**
3. **Vous verrez des messages comme :**

```
[Password Reset] Token généré pour demo@student.com: abc123def456...
[Password Reset] Lien: http://localhost:3001/reset-password?token=abc123def456...
```

4. **Copiez le token** depuis les logs
5. **Utilisez le lien** directement ou accédez à `/reset-password?token=TOKEN_ICI`

### Méthode 2 : Utiliser la Réponse de l'API (Mode Développement)

En mode développement, le token est aussi retourné dans la réponse de l'API (mais pas en production pour la sécurité).

---

## 🔧 Pourquoi l'Email n'est pas Envoyé ?

### Raisons Techniques

1. **Mode Développement** : Pour faciliter les tests, l'email n'est pas envoyé
2. **Configuration SMTP manquante** : Il faut configurer un serveur SMTP (Gmail, SendGrid, etc.)
3. **Pas encore implémenté** : Le code pour envoyer l'email existe mais n'est pas activé dans le serveur démo

### Code Actuel

Dans `backend/src/demo-server-secure.js`, vous verrez :

```javascript
// TODO: En production, envoyer l'email avec le lien
// Pour l'instant, on retourne le token en développement
```

---

## ✅ Comment Activer l'Envoi d'Email

### Étape 1 : Configurer SMTP dans `.env`

Ajoutez ces variables dans `backend/.env` :

```env
# Configuration Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-app
FROM_EMAIL=votre-email@gmail.com
FROM_NAME=Student Finance Tracker
FRONTEND_URL=http://localhost:3001
```

### Étape 2 : Utiliser Gmail (Exemple)

1. **Activez l'authentification à deux facteurs** sur votre compte Gmail
2. **Générez un mot de passe d'application** :
   - Allez sur https://myaccount.google.com/apppasswords
   - Créez un mot de passe d'application
   - Utilisez ce mot de passe dans `SMTP_PASSWORD`

### Étape 3 : Modifier le Code du Serveur Démo

Dans `backend/src/demo-server-secure.js`, remplacez :

```javascript
// TODO: En production, envoyer l'email avec le lien
```

Par :

```javascript
// Envoyer l'email avec le lien
const emailService = require('./services/emailService');
const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/reset-password?token=${resetToken}`;

try {
  await emailService.sendEmail({
    to: user.email,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
      <h2>Réinitialisation de mot de passe</h2>
      <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
      <p>Cliquez sur le lien suivant :</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>Ce lien expire dans 10 minutes.</p>
      <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
    `
  });
  console.log(`[Password Reset] Email envoyé à ${user.email}`);
} catch (error) {
  console.error('[Password Reset] Erreur lors de l\'envoi de l\'email:', error);
  // En cas d'erreur, on retourne quand même le token en développement
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Password Reset] Token (fallback): ${resetToken}`);
  }
}
```

---

## 🚀 Solutions Alternatives

### Option 1 : Utiliser un Service d'Email (Recommandé pour Production)

- **SendGrid** : https://sendgrid.com/
- **Mailgun** : https://www.mailgun.com/
- **Amazon SES** : https://aws.amazon.com/ses/
- **Resend** : https://resend.com/

### Option 2 : Utiliser Gmail (Simple pour Tests)

Comme expliqué ci-dessus, configurez Gmail avec un mot de passe d'application.

### Option 3 : Continuer en Mode Développement

Pour les tests, continuez à utiliser les logs du serveur pour obtenir le token.

---

## 📋 Checklist pour Activer l'Email

- [ ] Variables SMTP configurées dans `.env`
- [ ] Service `emailService.js` disponible
- [ ] Code modifié dans `demo-server-secure.js` pour envoyer l'email
- [ ] Test d'envoi d'email réussi
- [ ] Vérification de la réception de l'email

---

## 🧪 Test de l'Envoi d'Email

Une fois configuré, testez avec :

```bash
# Dans le terminal du backend
node -e "
const emailService = require('./src/services/emailService');
emailService.sendEmail({
  to: 'votre-email@exemple.com',
  subject: 'Test',
  html: '<p>Test d\'envoi d\'email</p>'
}).then(() => console.log('Email envoyé!')).catch(err => console.error('Erreur:', err));
"
```

---

## ⚠️ Important

### En Production

- ✅ **N'envoyez JAMAIS le token dans la réponse API**
- ✅ **Envoyez-le UNIQUEMENT par email**
- ✅ **Utilisez HTTPS pour les liens de réinitialisation**
- ✅ **Vérifiez que l'email est bien envoyé**

### En Développement

- ✅ **Le token peut être affiché dans les logs**
- ✅ **Le token peut être retourné dans la réponse (pour faciliter les tests)**
- ⚠️ **Ne faites PAS cela en production !**

---

## 📚 Ressources

- Guide de récupération : `GUIDE_RECUPERATION_MOT_DE_PASSE.md`
- Service email : `backend/src/services/emailService.js`
- Configuration : `backend/env.example`

---

## 🎯 Résumé

**Pourquoi pas d'email ?**
- L'envoi d'email n'est pas implémenté en mode démo
- C'est normal pour le développement

**Comment obtenir le token ?**
- Vérifiez les logs du serveur backend
- Le token est affiché après la demande de réinitialisation

**Comment activer l'email ?**
- Configurez SMTP dans `.env`
- Modifiez le code pour utiliser `emailService`
- Testez l'envoi

**Pour l'instant :**
- Utilisez les logs du serveur pour obtenir le token
- C'est la méthode la plus simple pour les tests

---

**En résumé : C'est normal de ne pas recevoir d'email en mode développement. Utilisez les logs du serveur pour obtenir le token !** 📝

