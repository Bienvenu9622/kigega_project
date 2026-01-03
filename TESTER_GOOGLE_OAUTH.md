# 🧪 Tester l'Authentification Google OAuth

## ✅ Configuration Terminée!

Félicitations! Vous avez terminé la configuration de Google OAuth. Maintenant, testons que tout fonctionne correctement.

---

## 🚀 Étapes pour Tester

### Étape 1: Installer les Dépendances

Si vous ne l'avez pas encore fait, installez les nouvelles dépendances:

```bash
cd backend
npm install
```

Cela installera:
- `passport`
- `passport-google-oauth20`
- `express-session`

### Étape 2: Démarrer le Serveur Backend

```bash
cd backend
npm start
```

**Ou pour le mode démo:**
```bash
npm run demo:secure
```

**Vérifiez que vous voyez:**
```
✅ Connexion à la base de données établie avec succès.
✅ Modèles de base de données synchronisés.
🚀 Serveur démarré sur le port 3000
```

### Étape 3: Démarrer le Frontend

Dans un **nouveau terminal**:

```bash
cd frontend
npm start
```

Le frontend devrait s'ouvrir automatiquement sur http://localhost:3001

### Étape 4: Tester l'Authentification Google

1. **Ouvrez votre navigateur** sur http://localhost:3001

2. **Cliquez sur "Connexion"** ou **"Inscription"**

3. **Cliquez sur le bouton "Continuer avec Google"**
   - Vous devriez voir un bouton avec l'icône Google

4. **Vous serez redirigé vers Google**
   - Sélectionnez votre compte Google
   - Cliquez sur "Autoriser" ou "Continuer"

5. **Vous serez redirigé vers l'application**
   - Vous devriez être automatiquement connecté
   - Vous serez redirigé vers la page d'accueil (`/home`)

---

## ✅ Vérification du Succès

Si tout fonctionne correctement, vous devriez:

- ✅ Être redirigé vers Google lors du clic sur "Continuer avec Google"
- ✅ Pouvoir sélectionner votre compte Google
- ✅ Être redirigé vers l'application après autorisation
- ✅ Être automatiquement connecté
- ✅ Voir votre nom dans l'interface
- ✅ Pouvoir accéder à toutes les fonctionnalités de l'application

---

## ⚠️ Résolution de Problèmes

### Erreur: "redirect_uri_mismatch"

**Symptôme:** Message d'erreur Google indiquant que l'URI de redirection ne correspond pas

**Solution:**
1. Vérifiez dans Google Cloud Console:
   - `APIs & Services` → `Identifiants`
   - Cliquez sur votre ID client OAuth
   - Vérifiez que `http://localhost:3000/api/auth/google/callback` est dans "URI de redirection autorisés"
   - Vérifiez qu'il n'y a pas d'espaces ou de caractères supplémentaires

2. Vérifiez dans `backend/.env`:
   ```env
   GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
   ```
   - Doit correspondre exactement à l'URI dans Google Cloud Console

### Erreur: "invalid_client"

**Symptôme:** Erreur lors de l'authentification

**Solution:**
1. Vérifiez que `GOOGLE_CLIENT_ID` dans `.env` est correct
2. Vérifiez que `GOOGLE_CLIENT_SECRET` dans `.env` est correct
3. Vérifiez qu'il n'y a pas d'espaces avant/après les valeurs
4. Redémarrez le serveur backend après modification

### Erreur: "access_denied"

**Symptôme:** Google refuse l'autorisation

**Solution:**
1. Vérifiez que votre email est dans "Utilisateurs de test" dans Google Cloud Console
2. Vérifiez que l'écran de consentement OAuth est configuré
3. Attendez quelques minutes après la configuration (Google peut prendre du temps)

### Le bouton Google ne fait rien

**Symptôme:** Rien ne se passe quand on clique sur le bouton

**Solution:**
1. Ouvrez la console du navigateur (F12)
2. Vérifiez s'il y a des erreurs JavaScript
3. Vérifiez que le backend est démarré
4. Vérifiez que l'URL dans le bouton est correcte:
   ```javascript
   window.location.href = 'http://localhost:3000/api/auth/google'
   ```

### Erreur: "Cannot find module 'passport'"

**Symptôme:** Le serveur ne démarre pas avec une erreur de module manquant

**Solution:**
```bash
cd backend
npm install
```

### Erreur de session

**Symptôme:** Erreur liée à express-session

**Solution:**
1. Vérifiez que `SESSION_SECRET` est configuré dans `.env`
2. Vérifiez que le secret est long (au moins 64 caractères)
3. Redémarrez le serveur backend

---

## 🔍 Vérification des Logs

### Backend

Vérifiez les logs du serveur backend pour voir:
- ✅ Connexion réussie à la base de données
- ✅ Routes OAuth chargées
- ✅ Serveur démarré sur le port 3000

### Frontend

Ouvrez la console du navigateur (F12) pour voir:
- ✅ Pas d'erreurs JavaScript
- ✅ Requêtes API réussies
- ✅ Redirection vers Google

---

## 📊 Checklist de Test

- [ ] Dépendances installées (`npm install` dans backend)
- [ ] Serveur backend démarré sans erreur
- [ ] Frontend démarré sans erreur
- [ ] Bouton "Continuer avec Google" visible
- [ ] Clic sur le bouton redirige vers Google
- [ ] Sélection du compte Google fonctionne
- [ ] Autorisation Google acceptée
- [ ] Redirection vers l'application réussie
- [ ] Utilisateur connecté automatiquement
- [ ] Interface utilisateur affiche le nom de l'utilisateur

---

## 🎯 Test Complet

### Scénario 1: Nouvel Utilisateur

1. Cliquez sur "Inscription"
2. Cliquez sur "Continuer avec Google"
3. Sélectionnez un compte Google qui n'est pas encore dans la base de données
4. Autorisez l'application
5. **Résultat attendu:** Un nouveau compte est créé automatiquement et vous êtes connecté

### Scénario 2: Utilisateur Existant

1. Cliquez sur "Connexion"
2. Cliquez sur "Continuer avec Google"
3. Sélectionnez un compte Google déjà utilisé
4. Autorisez l'application
5. **Résultat attendu:** Vous êtes connecté avec votre compte existant

### Scénario 3: Liaison de Compte

1. Créez un compte avec email/mot de passe
2. Déconnectez-vous
3. Connectez-vous avec Google en utilisant le même email
4. **Résultat attendu:** Le compte Google est lié à votre compte existant

---

## ✅ Configuration Réussie!

Si tous les tests passent, votre authentification Google OAuth est **opérationnelle**! 🎉

Vous pouvez maintenant:
- ✅ Permettre aux utilisateurs de s'inscrire avec Google
- ✅ Permettre aux utilisateurs de se connecter avec Google
- ✅ Créer automatiquement des comptes pour les nouveaux utilisateurs
- ✅ Lier les comptes Google aux comptes existants

---

## 📝 Notes

- Les utilisateurs créés via Google ont leur email automatiquement vérifié
- Les utilisateurs peuvent toujours utiliser email/mot de passe même s'ils se sont inscrits avec Google
- Les comptes peuvent être liés (même email = même compte)

---

## 🚀 Prochaines Étapes

Une fois que tout fonctionne:

1. **Testez avec plusieurs comptes Google**
2. **Vérifiez que les données sont bien sauvegardées**
3. **Testez la déconnexion et reconnexion**
4. **Préparez la configuration pour la production** (quand vous déployez)

---

**Bon test! 🎉**

