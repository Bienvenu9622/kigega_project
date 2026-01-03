# 🔐 Configuration Google OAuth - Guide Étape par Étape

## 📋 Vue d'Ensemble

Ce guide vous accompagne pas à pas pour configurer Google OAuth dans votre application Student Finance Tracker.

**Temps estimé:** 15-20 minutes

---

## 🚀 Étape 1: Accéder à Google Cloud Console

1. **Ouvrez votre navigateur** et allez sur:
   ```
   https://console.cloud.google.com/
   ```

2. **Connectez-vous** avec votre compte Google
   - Utilisez un compte Google professionnel ou personnel

3. **Acceptez les conditions** si c'est votre première visite

---

## 🆕 Étape 2: Créer un Nouveau Projet

1. **En haut de la page**, cliquez sur le sélecteur de projet
   - Vous verrez "Sélectionner un projet" ou le nom d'un projet existant

2. **Cliquez sur "NOUVEAU PROJET"** (bouton en haut à droite)

3. **Remplissez le formulaire:**
   - **Nom du projet:** `Student Finance Tracker` (ou un nom de votre choix)
   - **Organisation:** Laissez par défaut (si vous avez une organisation)
   - **Emplacement:** Laissez par défaut

4. **Cliquez sur "CRÉER"**

5. **Attendez quelques secondes** que le projet soit créé

6. **Sélectionnez le projet** dans le sélecteur en haut

---

## 🔧 Étape 3: Activer l'API Google+

1. **Dans le menu de gauche**, cliquez sur:
   ```
   APIs & Services → Bibliothèque
   ```

2. **Dans la barre de recherche**, tapez:
   ```
   Google+ API
   ```

3. **Cliquez sur "Google+ API"** dans les résultats

4. **Cliquez sur le bouton "ACTIVER"** (en haut de la page)

5. **Attendez quelques secondes** que l'API soit activée
   - Vous verrez un message de confirmation

---

## ⚙️ Étape 4: Configurer l'Écran de Consentement OAuth

1. **Dans le menu de gauche**, cliquez sur:
   ```
   APIs & Services → Écran de consentement OAuth
   ```

2. **Sélectionnez le type d'utilisateur:**
   - **Externe** (recommandé pour le développement et la plupart des cas)
   - **Interne** (uniquement si vous avez Google Workspace)

3. **Cliquez sur "CRÉER"**

4. **Remplissez le formulaire "Informations sur l'application":**

   **Champs obligatoires:**
   - **Nom de l'application:** `Student Finance Tracker`
   - **Email de support utilisateur:** Votre adresse email
   - **Logo de l'application:** (Optionnel) Téléchargez un logo si vous en avez un
   - **Domaine autorisé de l'application:** `localhost` (pour le développement)
   - **Email du développeur:** Votre adresse email

   **Champs optionnels:**
   - Page d'accueil de l'application: `http://localhost:3001`
   - Politique de confidentialité: (Optionnel)
   - Conditions d'utilisation: (Optionnel)

5. **Cliquez sur "ENREGISTRER ET CONTINUER"**

6. **Étape "Scopes" (Portées):**
   - Cliquez sur "AJOUTER OU SUPPRIMER DES PORTÉES"
   - Cochez les portées suivantes:
     - ✅ `email` (Email de l'utilisateur)
     - ✅ `profile` (Informations de profil de base)
   - Cliquez sur "Mettre à jour"
   - Cliquez sur "ENREGISTRER ET CONTINUER"

7. **Étape "Utilisateurs de test" (pour le développement):**
   - Cliquez sur "AJOUTER DES UTILISATEURS"
   - Ajoutez votre adresse email Google
   - Cliquez sur "AJOUTER"
   - Cliquez sur "ENREGISTRER ET CONTINUER"

8. **Étape "Résumé":**
   - Vérifiez les informations
   - Cliquez sur "RETOUR AU TABLEAU DE BORD"

---

## 🔑 Étape 5: Créer les Identifiants OAuth

1. **Dans le menu de gauche**, cliquez sur:
   ```
   APIs & Services → Identifiants
   ```

2. **En haut de la page**, cliquez sur:
   ```
   + CRÉER DES IDENTIFIANTS → ID client OAuth 2.0
   ```

3. **Remplissez le formulaire:**

   **Type d'application:**
   - Sélectionnez: **Application Web**

   **Nom:**
   - Entrez: `Student Finance Tracker Web Client`

   **URI de redirection autorisés:**
   - Cliquez sur "AJOUTER UN URI"
   - Pour le développement, ajoutez:
     ```
     http://localhost:3000/api/auth/google/callback
     ```
   - Pour la production (plus tard), ajoutez:
     ```
     https://votre-domaine.com/api/auth/google/callback
     ```

4. **Cliquez sur "CRÉER"**

5. **Une fenêtre popup s'affiche** avec vos identifiants:
   - **ID client:** Copiez cette valeur (ex: `123456789-abc123def456.apps.googleusercontent.com`)
   - **Secret client:** Copiez cette valeur (ex: `GOCSPX-abc123def456`)
   - ⚠️ **Important:** Le secret client n'est affiché qu'une seule fois! Copiez-le maintenant!

6. **Cliquez sur "OK"** pour fermer la fenêtre

---

## 📝 Étape 6: Configurer le Fichier .env

1. **Ouvrez le fichier** `backend/.env` dans votre éditeur

2. **Ajoutez ou modifiez** les lignes suivantes:

```env
# Google OAuth
GOOGLE_CLIENT_ID=votre-id-client-copié-ici
GOOGLE_CLIENT_SECRET=votre-secret-client-copié-ici
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Session (nécessaire pour OAuth)
SESSION_SECRET=votre-session-secret-aleatoire-ici

# Frontend URL (pour la redirection après authentification)
FRONTEND_URL=http://localhost:3001
```

3. **Remplacez les valeurs:**
   - `votre-id-client-copié-ici` → Votre ID client Google
   - `votre-secret-client-copié-ici` → Votre secret client Google
   - `votre-session-secret-aleatoire-ici` → Générez un secret aléatoire (voir ci-dessous)

4. **Générer un SESSION_SECRET:**
   ```bash
   # Dans le terminal, exécutez:
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
   - Copiez le résultat et utilisez-le comme `SESSION_SECRET`

---

## ✅ Étape 7: Vérifier la Configuration

1. **Vérifiez que le fichier `.env` contient:**
   - ✅ `GOOGLE_CLIENT_ID` (non vide)
   - ✅ `GOOGLE_CLIENT_SECRET` (non vide)
   - ✅ `GOOGLE_CALLBACK_URL` (correspond à l'URI configuré dans Google Cloud)
   - ✅ `SESSION_SECRET` (non vide)

2. **Vérifiez dans Google Cloud Console:**
   - ✅ L'API Google+ est activée
   - ✅ L'écran de consentement est configuré
   - ✅ Les URI de redirection correspondent

---

## 🧪 Étape 8: Tester l'Authentification

1. **Installez les dépendances** (si pas déjà fait):
   ```bash
   cd backend
   npm install
   ```

2. **Démarrez le serveur backend:**
   ```bash
   npm start
   # ou
   npm run demo:secure
   ```

3. **Démarrez le frontend** (dans un autre terminal):
   ```bash
   cd frontend
   npm start
   ```

4. **Testez l'authentification:**
   - Ouvrez http://localhost:3001
   - Cliquez sur "Connexion" ou "Inscription"
   - Cliquez sur "Continuer avec Google"
   - Vous devriez être redirigé vers Google
   - Sélectionnez votre compte Google
   - Autorisez l'application
   - Vous devriez être redirigé vers l'application et connecté!

---

## ⚠️ Résolution de Problèmes

### Erreur: "redirect_uri_mismatch"

**Symptôme:** Message d'erreur lors de la redirection Google

**Solution:**
1. Vérifiez que `GOOGLE_CALLBACK_URL` dans `.env` correspond exactement à l'URI dans Google Cloud Console
2. Vérifiez qu'il n'y a pas d'espaces ou de caractères supplémentaires
3. Assurez-vous que l'URI commence par `http://` (développement) ou `https://` (production)

**Exemple correct:**
```
http://localhost:3000/api/auth/google/callback
```

**Exemples incorrects:**
```
http://localhost:3000/api/auth/google/callback/  (slash final)
http://localhost:3000/api/auth/google/callback   (espace à la fin)
localhost:3000/api/auth/google/callback         (manque http://)
```

### Erreur: "invalid_client"

**Symptôme:** Erreur lors de l'authentification

**Solution:**
1. Vérifiez que `GOOGLE_CLIENT_ID` est correct
2. Vérifiez que `GOOGLE_CLIENT_SECRET` est correct
3. Assurez-vous qu'il n'y a pas d'espaces avant/après les valeurs dans `.env`

### Erreur: "access_denied"

**Symptôme:** Google refuse l'autorisation

**Solution:**
1. Vérifiez que vous avez ajouté votre email dans "Utilisateurs de test"
2. Vérifiez que l'écran de consentement est publié (ou en mode test)
3. Attendez quelques minutes après la configuration (Google peut prendre du temps)

### Le bouton Google ne fonctionne pas

**Symptôme:** Rien ne se passe quand on clique sur le bouton

**Solution:**
1. Vérifiez la console du navigateur (F12) pour les erreurs
2. Vérifiez que le backend est démarré
3. Vérifiez que `REACT_APP_API_URL` est défini ou que l'URL par défaut est correcte

---

## 🔒 Pour la Production

Quand vous déployez en production:

1. **Mettez à jour les URI de redirection** dans Google Cloud Console:
   ```
   https://votre-domaine.com/api/auth/google/callback
   ```

2. **Mettez à jour `.env`:**
   ```env
   GOOGLE_CALLBACK_URL=https://votre-domaine.com/api/auth/google/callback
   FRONTEND_URL=https://votre-domaine.com
   ```

3. **Publiez l'écran de consentement:**
   - Allez dans "Écran de consentement OAuth"
   - Cliquez sur "PUBLIER L'APPLICATION"
   - Votre application sera accessible à tous les utilisateurs Google

4. **Utilisez HTTPS:**
   - Google OAuth nécessite HTTPS en production
   - Configurez un certificat SSL pour votre domaine

---

## 📊 Checklist de Configuration

- [ ] Projet Google Cloud créé
- [ ] API Google+ activée
- [ ] Écran de consentement OAuth configuré
- [ ] Scopes `email` et `profile` ajoutés
- [ ] Utilisateurs de test ajoutés (développement)
- [ ] ID client OAuth créé
- [ ] URI de redirection configuré dans Google Cloud
- [ ] Variables d'environnement configurées dans `.env`
- [ ] `SESSION_SECRET` généré et configuré
- [ ] Dépendances installées (`npm install`)
- [ ] Serveur backend redémarré
- [ ] Test d'authentification Google réussi

---

## 🎯 Résumé Rapide

1. **Google Cloud Console** → Créer un projet
2. **Activer Google+ API**
3. **Configurer l'écran de consentement OAuth**
4. **Créer un ID client OAuth 2.0**
5. **Configurer `.env`** avec les identifiants
6. **Tester l'authentification**

---

## 📞 Besoin d'Aide?

Si vous rencontrez des problèmes:

1. Vérifiez les logs du serveur backend
2. Vérifiez la console du navigateur (F12)
3. Consultez la documentation Google: https://developers.google.com/identity/protocols/oauth2
4. Vérifiez que toutes les étapes de ce guide sont complétées

---

## ✅ Configuration Terminée!

Une fois toutes les étapes complétées, vous pourrez:
- ✅ Permettre aux utilisateurs de s'inscrire avec Google
- ✅ Permettre aux utilisateurs de se connecter avec Google
- ✅ Créer automatiquement des comptes pour les nouveaux utilisateurs
- ✅ Lier les comptes Google aux comptes existants

**Bon développement! 🚀**

