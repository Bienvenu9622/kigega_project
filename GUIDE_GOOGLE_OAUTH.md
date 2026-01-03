# 🔐 Guide d'Intégration Google OAuth

## 📋 Vue d'Ensemble

L'application supporte maintenant l'authentification via Google OAuth, permettant aux utilisateurs de s'inscrire et se connecter avec leur compte Google.

---

## 🚀 Configuration

### Étape 1: Créer un Projet Google Cloud

1. **Accéder à Google Cloud Console:**
   - Allez sur: https://console.cloud.google.com/
   - Connectez-vous avec votre compte Google

2. **Créer un nouveau projet:**
   - Cliquez sur "Sélectionner un projet" → "Nouveau projet"
   - Nommez votre projet (ex: "Student Finance Tracker")
   - Cliquez sur "Créer"

### Étape 2: Activer l'API Google OAuth

1. **Activer Google+ API:**
   - Dans le menu, allez dans "APIs & Services" → "Bibliothèque"
   - Recherchez "Google+ API"
   - Cliquez sur "Activer"

2. **Configurer l'écran de consentement OAuth:**
   - Allez dans "APIs & Services" → "Écran de consentement OAuth"
   - Sélectionnez "Externe" (ou "Interne" si vous avez Google Workspace)
   - Remplissez les informations:
     - **Nom de l'application:** Student Finance Tracker
     - **Email de support utilisateur:** votre email
     - **Domaine autorisé:** localhost (pour le développement)
   - Cliquez sur "Enregistrer et continuer"
   - Ajoutez les scopes nécessaires:
     - `email`
     - `profile`
   - Cliquez sur "Enregistrer et continuer"
   - Ajoutez des utilisateurs de test (optionnel pour le développement)
   - Cliquez sur "Retour au tableau de bord"

### Étape 3: Créer les Identifiants OAuth

1. **Créer les identifiants:**
   - Allez dans "APIs & Services" → "Identifiants"
   - Cliquez sur "Créer des identifiants" → "ID client OAuth 2.0"

2. **Configurer l'ID client:**
   - **Type d'application:** Application Web
   - **Nom:** Student Finance Tracker Web Client
   - **URI de redirection autorisés:**
     - Pour le développement: `http://localhost:3000/api/auth/google/callback`
     - Pour la production: `https://votre-domaine.com/api/auth/google/callback`
   - Cliquez sur "Créer"

3. **Copier les identifiants:**
   - **ID client:** Copiez cette valeur
   - **Secret client:** Copiez cette valeur (visible une seule fois!)

### Étape 4: Configurer le Fichier .env

Éditez `backend/.env` et ajoutez:

```env
# Google OAuth
GOOGLE_CLIENT_ID=votre-google-client-id
GOOGLE_CLIENT_SECRET=votre-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
```

**Important:** 
- Remplacez `votre-google-client-id` par votre ID client Google
- Remplacez `votre-google-client-secret` par votre secret client Google
- Pour la production, changez `GOOGLE_CALLBACK_URL` avec votre domaine

---

## 🔄 Fonctionnement

### Flux d'Authentification

1. **L'utilisateur clique sur "Continuer avec Google"**
   - Le frontend redirige vers `/api/auth/google`
   - Le backend redirige vers Google pour l'authentification

2. **L'utilisateur s'authentifie sur Google**
   - Google demande l'autorisation
   - L'utilisateur accepte

3. **Google redirige vers le callback**
   - URL: `/api/auth/google/callback`
   - Google envoie un code d'autorisation

4. **Le backend traite l'authentification**
   - Échange le code contre un token d'accès
   - Récupère les informations du profil Google
   - Crée ou trouve l'utilisateur dans la base de données
   - Génère un token JWT pour l'application

5. **Redirection vers le frontend**
   - Le backend redirige vers `/auth/google/callback?token=...`
   - Le frontend sauvegarde le token
   - L'utilisateur est connecté

---

## 📊 Gestion des Utilisateurs

### Nouvel Utilisateur

Si l'utilisateur n'existe pas:
- ✅ Un nouveau compte est créé automatiquement
- ✅ Email vérifié automatiquement (via Google)
- ✅ Prénom et nom extraits du profil Google
- ✅ `googleId` et `provider` sauvegardés

### Utilisateur Existant

Si l'utilisateur existe déjà:
- ✅ Si l'email correspond → Le compte Google est lié
- ✅ Si le `googleId` correspond → Connexion directe
- ✅ Email vérifié automatiquement

---

## 🔐 Sécurité

### Bonnes Pratiques

1. **Ne jamais exposer le secret client:**
   - ✅ Gardez-le dans `.env`
   - ❌ Ne le commitez jamais dans Git
   - ✅ Utilisez des variables d'environnement

2. **HTTPS en production:**
   - ✅ Utilisez toujours HTTPS en production
   - ✅ Configurez les URI de redirection avec HTTPS

3. **Validation des tokens:**
   - ✅ Les tokens JWT sont signés et vérifiés
   - ✅ Les tokens expirent après une durée définie

4. **Protection CSRF:**
   - ✅ Les sessions sont protégées
   - ✅ Les cookies sont sécurisés

---

## 🛠️ Résolution de Problèmes

### Erreur: "redirect_uri_mismatch"

**Cause:** L'URI de redirection ne correspond pas à celle configurée dans Google Cloud Console.

**Solution:**
1. Vérifiez `GOOGLE_CALLBACK_URL` dans `.env`
2. Vérifiez les "URI de redirection autorisés" dans Google Cloud Console
3. Assurez-vous qu'ils correspondent exactement (y compris http/https)

### Erreur: "invalid_client"

**Cause:** L'ID client ou le secret client est incorrect.

**Solution:**
1. Vérifiez `GOOGLE_CLIENT_ID` dans `.env`
2. Vérifiez `GOOGLE_CLIENT_SECRET` dans `.env`
3. Assurez-vous qu'il n'y a pas d'espaces supplémentaires

### Erreur: "access_denied"

**Cause:** L'utilisateur a refusé l'autorisation ou l'écran de consentement n'est pas configuré.

**Solution:**
1. Vérifiez la configuration de l'écran de consentement OAuth
2. Ajoutez l'utilisateur comme testeur si nécessaire
3. Vérifiez que les scopes sont correctement configurés

### L'authentification fonctionne mais l'utilisateur n'est pas créé

**Cause:** Erreur lors de la création de l'utilisateur dans la base de données.

**Solution:**
1. Vérifiez les logs du serveur backend
2. Vérifiez que la base de données est accessible
3. Vérifiez que le modèle User supporte `googleId` et `provider`

---

## 📝 Variables d'Environnement Requises

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Session (pour OAuth)
SESSION_SECRET=your-session-secret-here

# Frontend URL (pour la redirection)
FRONTEND_URL=http://localhost:3001
```

---

## ✅ Checklist de Configuration

- [ ] Projet Google Cloud créé
- [ ] Google+ API activée
- [ ] Écran de consentement OAuth configuré
- [ ] ID client OAuth créé
- [ ] URI de redirection configurée
- [ ] Variables d'environnement configurées dans `.env`
- [ ] Dépendances installées (`npm install`)
- [ ] Serveur backend redémarré
- [ ] Test d'authentification Google réussi

---

## 🎯 Utilisation

### Pour l'Utilisateur

1. Cliquez sur "Continuer avec Google" sur la page de connexion ou d'inscription
2. Sélectionnez votre compte Google
3. Autorisez l'application à accéder à votre profil
4. Vous êtes automatiquement connecté!

### Pour le Développeur

Les routes disponibles:
- `GET /api/auth/google` - Démarre l'authentification Google
- `GET /api/auth/google/callback` - Callback après authentification

---

## 📚 Ressources

- [Documentation Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Passport.js Google Strategy](http://www.passportjs.org/packages/passport-google-oauth20/)

