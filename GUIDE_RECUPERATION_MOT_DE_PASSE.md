# Guide : Récupération de mot de passe

## 🔐 Comment un utilisateur peut récupérer son mot de passe

L'application FinanceTracker permet aux utilisateurs de réinitialiser leur mot de passe s'ils l'ont oublié. Voici comment cela fonctionne :

---

## 📋 Processus de récupération

### Étape 1 : Demande de réinitialisation

1. **Accès à la page "Mot de passe oublié"**
   - Depuis l'écran de connexion, cliquer sur **"Mot de passe oublié ?"**
   - Ou accéder directement à : `http://localhost:3001/forgot-password`

2. **Saisie de l'email**
   - L'utilisateur entre son adresse email
   - Validation du format email

3. **Envoi de la demande**
   - Clic sur **"Envoyer le lien de réinitialisation"**
   - Une requête est envoyée au backend : `POST /api/auth/forgot-password`

### Étape 2 : Génération du token

Le backend :
- ✅ Vérifie si l'email existe dans la base de données
- ✅ Génère un token de réinitialisation sécurisé (32 bytes hex)
- ✅ Définit une expiration (10 minutes)
- ✅ Stocke le token dans la base de données
- ✅ Envoie un email avec le lien de réinitialisation (en production)

**Sécurité :**
- Le message est identique que l'email existe ou non (pour ne pas révéler les emails)
- Le token expire après 10 minutes
- Le token est unique et aléatoire

### Étape 3 : Réinitialisation du mot de passe

1. **Accès au lien de réinitialisation**
   - L'utilisateur clique sur le lien dans l'email
   - Format : `http://localhost:3001/reset-password?token=XXXXX`
   - Ou accès direct avec le token

2. **Saisie du nouveau mot de passe**
   - L'utilisateur entre son nouveau mot de passe
   - Confirmation du mot de passe
   - Validation : minimum 6 caractères, correspondance des deux champs

3. **Soumission**
   - Clic sur **"Réinitialiser le mot de passe"**
   - Requête : `POST /api/auth/reset-password`

### Étape 4 : Mise à jour

Le backend :
- ✅ Vérifie que le token est valide et non expiré
- ✅ Hash le nouveau mot de passe (bcrypt, 12 rounds)
- ✅ Met à jour le mot de passe dans la base de données
- ✅ Supprime le token de réinitialisation
- ✅ Retourne un message de succès

---

## 🔧 Configuration

### Mode Développement

En mode développement, le token est retourné dans la réponse pour faciliter les tests :

```json
{
  "success": true,
  "message": "Si cet email existe, vous recevrez un lien de réinitialisation",
  "resetToken": "abc123..." // Uniquement en développement
}
```

**⚠️ Important :** En production, le token ne doit JAMAIS être retourné dans la réponse. Il doit être envoyé uniquement par email.

### Mode Production

En production :
1. Le token est généré et stocké
2. Un email est envoyé avec le lien de réinitialisation
3. Le token n'est jamais exposé dans la réponse API

---

## 📧 Envoi d'email (À implémenter)

Actuellement, l'envoi d'email n'est pas implémenté. Pour l'activer :

### Configuration requise

1. **Variables d'environnement** (`.env`) :
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-app
EMAIL_FROM=noreply@financetracker.com
FRONTEND_URL=http://localhost:3001
```

2. **Service email** (à créer dans `backend/src/services/emailService.js`) :
```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

async function sendPasswordResetEmail(email, resetToken) {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
      <h2>Réinitialisation de mot de passe</h2>
      <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
      <p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe :</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>Ce lien expire dans 10 minutes.</p>
      <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
    `
  });
}
```

3. **Modifier `forgotPassword` dans `authController.js`** :
```javascript
// Remplacer le TODO par :
await sendPasswordResetEmail(user.email, resetToken);
```

---

## 🛡️ Sécurité

### Mesures de sécurité implémentées

✅ **Token sécurisé** : Généré avec `crypto.randomBytes(32)`  
✅ **Expiration** : Token valide 10 minutes uniquement  
✅ **Hashage** : Nouveau mot de passe hashé avec bcrypt (12 rounds)  
✅ **Validation** : Vérification du format email et longueur du mot de passe  
✅ **Protection** : Ne révèle pas si l'email existe ou non  
✅ **Rate limiting** : Limitation des tentatives (via middleware)  

### Bonnes pratiques

1. **Ne jamais exposer le token** en production
2. **Utiliser HTTPS** pour les liens de réinitialisation
3. **Limiter les tentatives** de réinitialisation par IP
4. **Logger les tentatives** de réinitialisation pour audit
5. **Invalider les tokens** après utilisation

---

## 🧪 Test de la fonctionnalité

### Test manuel

1. **Demander une réinitialisation** :
   ```bash
   curl -X POST http://localhost:3000/api/auth/forgot-password \
     -H "Content-Type: application/json" \
     -d '{"email": "user@example.com"}'
   ```

2. **En développement, récupérer le token** depuis la réponse

3. **Réinitialiser le mot de passe** :
   ```bash
   curl -X POST http://localhost:3000/api/auth/reset-password \
     -H "Content-Type: application/json" \
     -d '{"token": "TOKEN_RECUPERE", "password": "nouveauMotDePasse123"}'
   ```

### Test via l'interface

1. Aller sur `/forgot-password`
2. Entrer un email valide
3. En développement, vérifier les logs du serveur pour le token
4. Aller sur `/reset-password?token=TOKEN`
5. Entrer le nouveau mot de passe
6. Se connecter avec le nouveau mot de passe

---

## 📱 Interface utilisateur

### Écran "Mot de passe oublié"

- Logo de l'application
- Formulaire avec champ email
- Message de confirmation après envoi
- Lien de retour à la connexion
- Design responsive

### Écran "Réinitialiser le mot de passe"

- Logo de l'application
- Formulaire avec nouveau mot de passe et confirmation
- Toggle pour afficher/masquer le mot de passe
- Validation en temps réel
- Message de succès avec redirection automatique
- Design responsive

---

## 🔄 Flux complet

```
Utilisateur oublie son mot de passe
         ↓
Clique sur "Mot de passe oublié ?"
         ↓
Saisit son email
         ↓
Backend génère un token (10 min)
         ↓
Email envoyé avec lien (production)
         ↓
Utilisateur clique sur le lien
         ↓
Redirection vers /reset-password?token=XXX
         ↓
Saisit nouveau mot de passe
         ↓
Backend vérifie le token
         ↓
Hash et met à jour le mot de passe
         ↓
Token supprimé
         ↓
Redirection vers /login
         ↓
Utilisateur se connecte avec nouveau mot de passe
```

---

## ❓ Problèmes courants

### "Token invalide ou expiré"
- Le token a expiré (10 minutes)
- Le token a déjà été utilisé
- Le token n'existe pas

**Solution :** Redemander une réinitialisation

### "Email non reçu"
- Vérifier les spams
- Vérifier que l'email est correct
- En développement, vérifier les logs du serveur

### "Erreur lors de la réinitialisation"
- Vérifier que le mot de passe respecte les critères (min 6 caractères)
- Vérifier que les deux mots de passe correspondent
- Vérifier que le token est valide

---

## 📝 Routes API

### POST `/api/auth/forgot-password`

**Body :**
```json
{
  "email": "user@example.com"
}
```

**Réponse (succès) :**
```json
{
  "success": true,
  "message": "Si cet email existe, vous recevrez un lien de réinitialisation"
}
```

### POST `/api/auth/reset-password`

**Body :**
```json
{
  "token": "abc123...",
  "password": "nouveauMotDePasse123"
}
```

**Réponse (succès) :**
```json
{
  "success": true,
  "message": "Mot de passe réinitialisé avec succès"
}
```

**Réponse (erreur) :**
```json
{
  "success": false,
  "error": {
    "message": "Token invalide ou expiré",
    "details": "Le token de réinitialisation est invalide ou a expiré"
  }
}
```

---

## ✅ Checklist d'implémentation

- [x] Backend : Route `/api/auth/forgot-password`
- [x] Backend : Route `/api/auth/reset-password`
- [x] Backend : Génération de token sécurisé
- [x] Backend : Validation et hashage du mot de passe
- [x] Frontend : Écran "Mot de passe oublié"
- [x] Frontend : Écran "Réinitialiser le mot de passe"
- [x] Frontend : Service `requestPasswordReset`
- [x] Frontend : Service `resetPassword`
- [x] Frontend : Routes dans App.tsx
- [ ] Backend : Service d'envoi d'email (à implémenter)
- [ ] Production : Configuration SMTP
- [ ] Production : Désactiver l'exposition du token

---

**Note :** La fonctionnalité est opérationnelle. Il reste à implémenter l'envoi d'email en production pour une utilisation complète.

