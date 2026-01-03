Origines JavaScript autorisées
# 🔐 Configuration du Fichier .env pour Google OAuth

## ⚠️ IMPORTANT: Sécurité

**NE PARTAGEZ JAMAIS** vos identifiants Google OAuth avec qui que ce soit, y compris avec moi (l'assistant IA)!

Ces identifiants sont **confidentiels** et doivent rester **privés**.

---

## 📝 Comment Configurer le Fichier .env

### Étape 1: Localiser le Fichier

Le fichier `.env` doit être dans le dossier `backend/`:
```
backend/.env
```

### Étape 2: Créer le Fichier (si nécessaire)

Si le fichier `.env` n'existe pas:

```bash
cd backend
cp env.example .env
```

### Étape 3: Ouvrir le Fichier .env

Ouvrez `backend/.env` dans votre éditeur de texte préféré.

### Étape 4: Ajouter les Identifiants Google

Ajoutez ou modifiez ces lignes dans le fichier `.env`:

```env
# Google OAuth
GOOGLE_CLIENT_ID=votre-id-client-google-ici
GOOGLE_CLIENT_SECRET=votre-secret-client-google-ici
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Session (nécessaire pour OAuth)
SESSION_SECRET=votre-secret-aleatoire-ici

# Frontend URL
FRONTEND_URL=http://localhost:3001
```

### Étape 5: Remplacer les Valeurs

**Remplacez:**
- `votre-id-client-google-ici` → Votre **ID client** copié depuis Google Cloud Console
- `votre-secret-client-google-ici` → Votre **Secret client** copié depuis Google Cloud Console
- `votre-secret-aleatoire-ici` → Un secret aléatoire (voir ci-dessous)

### Étape 6: Générer un SESSION_SECRET

Dans votre terminal, exécutez:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copiez le résultat et utilisez-le comme `SESSION_SECRET`.

---

## ✅ Exemple de Fichier .env Complet

```env
# Configuration de l'application
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:3001

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=password

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRE=30d

# Google OAuth
GOOGLE_CLIENT_ID=123456789-abc123def456ghi789jkl012mno345pq.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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45pq
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Session (nécessaire pour OAuth)
SESSION_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6

# WhatsApp Business API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_ACCESS_TOKEN=your-whatsapp-access-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_VERIFY_TOKEN=your-verify-token

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=your-email@gmail.com
FROM_NAME=Student Finance Tracker
```

**Note:** Les valeurs ci-dessus sont des exemples. Utilisez vos propres identifiants!

---

## 🔍 Vérification

### Vérifier que le Fichier est Correct

1. **Le fichier `.env` existe** dans `backend/`
2. **Les variables sont présentes:**
   - ✅ `GOOGLE_CLIENT_ID` (non vide)
   - ✅ `GOOGLE_CLIENT_SECRET` (non vide)
   - ✅ `GOOGLE_CALLBACK_URL` (correspond à l'URI dans Google Cloud)
   - ✅ `SESSION_SECRET` (non vide, long et aléatoire)

### Vérifier le Format

- ✅ Pas d'espaces autour du `=`
- ✅ Pas de guillemets autour des valeurs (sauf si nécessaire)
- ✅ Pas de caractères spéciaux non échappés
- ✅ Chaque variable sur une ligne séparée

**Exemple correct:**
```env
GOOGLE_CLIENT_ID=123456789-abc123.apps.googleusercontent.com
```

**Exemples incorrects:**
```env
GOOGLE_CLIENT_ID = 123456789-abc123.apps.googleusercontent.com  (espaces)
GOOGLE_CLIENT_ID="123456789-abc123.apps.googleusercontent.com"  (guillemets inutiles)
GOOGLE_CLIENT_ID=123456789-abc123.apps.googleusercontent.com/  (slash final)
```

---

## 🚀 Après Configuration

1. **Sauvegardez le fichier `.env`**

2. **Redémarrez le serveur backend:**
   ```bash
   cd backend
   npm start
   ```

3. **Testez l'authentification Google:**
   - Ouvrez http://localhost:3001
   - Cliquez sur "Continuer avec Google"
   - Vous devriez être redirigé vers Google

---

## 🔒 Sécurité

### ✅ À Faire

- ✅ Gardez le fichier `.env` **privé**
- ✅ Ajoutez `.env` à `.gitignore` (ne commitez jamais ce fichier)
- ✅ Utilisez des secrets différents pour développement et production
- ✅ Changez les secrets régulièrement

### ❌ À Ne Jamais Faire

- ❌ Ne commitez **jamais** le fichier `.env` dans Git
- ❌ Ne partagez **jamais** vos identifiants avec qui que ce soit
- ❌ Ne mettez **jamais** les identifiants dans le code source
- ❌ Ne publiez **jamais** les identifiants publiquement

---

## 📝 Checklist

- [ ] Fichier `.env` créé dans `backend/`
- [ ] `GOOGLE_CLIENT_ID` ajouté avec votre ID client
- [ ] `GOOGLE_CLIENT_SECRET` ajouté avec votre secret client
- [ ] `GOOGLE_CALLBACK_URL` configuré correctement
- [ ] `SESSION_SECRET` généré et ajouté
- [ ] `FRONTEND_URL` configuré
- [ ] Fichier sauvegardé
- [ ] Serveur backend redémarré
- [ ] Test d'authentification Google réussi

---

## ✅ Configuration Terminée!

Une fois le fichier `.env` configuré correctement, votre authentification Google OAuth sera prête à fonctionner!

**Rappel:** Ne partagez jamais vos identifiants Google OAuth!

