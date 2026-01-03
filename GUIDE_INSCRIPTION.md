# Guide d'Inscription - FinanceTracker

## 📝 Comment s'inscrire à l'application

### 🚀 Processus d'inscription

L'application FinanceTracker permet aux utilisateurs de s'inscrire facilement en quelques étapes simples :

### 1️⃣ **Accès à la page d'inscription**

Les utilisateurs peuvent accéder à la page d'inscription de plusieurs façons :

#### Option A : Depuis l'écran de connexion
- Ouvrir l'application
- Cliquer sur le lien **"Pas encore de compte ? S'inscrire"** en bas de l'écran de connexion
- Redirection automatique vers `/register`

#### Option B : URL directe
- Accéder directement à l'URL : `http://localhost:3001/register` (ou l'URL de production)

#### Option C : Depuis l'écran d'accueil (Splash Screen)
- Au premier lancement, l'utilisateur peut naviguer vers l'inscription

### 2️⃣ **Formulaire d'inscription**

Le formulaire d'inscription demande les informations suivantes :

#### Champs requis :
- **Prénom** : Le prénom de l'utilisateur (1-50 caractères)
- **Nom** : Le nom de famille (1-50 caractères)
- **Email** : Adresse email valide (doit contenir "@")
- **Mot de passe** : Minimum 6 caractères
- **Confirmer le mot de passe** : Doit correspondre au mot de passe

#### Validation côté client :
✅ Vérification que tous les champs sont remplis  
✅ Validation du format email (présence de "@")  
✅ Vérification de la longueur du mot de passe (minimum 6 caractères)  
✅ Confirmation que les deux mots de passe correspondent  
✅ Affichage/masquage du mot de passe avec un bouton toggle

### 3️⃣ **Soumission du formulaire**

Une fois le formulaire rempli :
1. L'utilisateur clique sur le bouton **"S'inscrire"**
2. Le formulaire est validé côté client
3. Si la validation réussit, une requête est envoyée au backend
4. Le backend valide les données avec Joi
5. Le mot de passe est hashé avec bcrypt (12 rounds)
6. Un compte utilisateur est créé
7. Un token JWT est généré pour l'authentification
8. L'utilisateur est automatiquement connecté
9. Redirection vers la page d'accueil (`/home`)

### 4️⃣ **Gestion des erreurs**

L'application gère plusieurs types d'erreurs :

#### Erreurs de validation :
- **Champs vides** : "Veuillez remplir tous les champs"
- **Email invalide** : "Veuillez saisir un email valide"
- **Mot de passe trop court** : "Le mot de passe doit contenir au moins 6 caractères"
- **Mots de passe différents** : "Les mots de passe ne correspondent pas"

#### Erreurs serveur :
- **Email déjà utilisé** : "Un compte avec cet email existe déjà" (409 Conflict)
- **Erreur de connexion** : "Impossible de se connecter au serveur"
- **Trop de requêtes** : Rate limiting activé (100 requêtes/15 min)
- **Erreur serveur** : Message d'erreur générique avec détails

### 5️⃣ **Modes de fonctionnement**

L'application fonctionne en deux modes :

#### Mode Démo (demo-server-secure.js)
- Inscription simplifiée pour les tests
- Les données sont stockées en mémoire
- Retourne un token JWT immédiatement
- Parfait pour le développement et les démos

#### Mode Production (server.js)
- Inscription complète avec base de données PostgreSQL
- Validation stricte avec Joi
- Hashage sécurisé du mot de passe (bcrypt)
- Vérification de l'unicité de l'email
- Génération de tokens JWT et refresh tokens
- Enregistrement de la date de dernière connexion

### 6️⃣ **Sécurité**

L'inscription inclut plusieurs mesures de sécurité :

✅ **Validation des entrées** : Joi schema validation  
✅ **Hashage des mots de passe** : bcrypt avec 12 rounds  
✅ **Protection CSRF** : Tokens CSRF pour les requêtes  
✅ **Rate limiting** : Limitation des tentatives d'inscription  
✅ **CORS sécurisé** : Origines autorisées uniquement  
✅ **Helmet** : Headers de sécurité HTTP  
✅ **Sanitization** : Nettoyage des données avant stockage  

### 7️⃣ **Après l'inscription**

Une fois inscrit, l'utilisateur :
- ✅ Est automatiquement connecté
- ✅ Reçoit un token JWT valide
- ✅ Est redirigé vers la page d'accueil
- ✅ Peut immédiatement commencer à utiliser l'application
- ✅ Peut ajouter des dépenses, voir les statistiques, etc.

### 8️⃣ **Lien vers la connexion**

Si l'utilisateur a déjà un compte :
- Un lien **"Déjà un compte ? Se connecter"** est disponible en bas du formulaire
- Redirection vers `/login`

## 🔧 Configuration technique

### Routes API

**Endpoint d'inscription** : `POST /api/auth/register`

**Body de la requête** :
```json
{
  "email": "utilisateur@example.com",
  "password": "motdepasse123",
  "firstName": "Jean",
  "lastName": "Dupont"
}
```

**Réponse en cas de succès** (201 Created) :
```json
{
  "success": true,
  "message": "Compte créé avec succès",
  "data": {
    "user": {
      "id": "uuid",
      "email": "utilisateur@example.com",
      "firstName": "Jean",
      "lastName": "Dupont"
    },
    "token": "jwt-token",
    "refreshToken": "refresh-token"
  }
}
```

**Réponse en cas d'erreur** (400/409/500) :
```json
{
  "success": false,
  "error": {
    "message": "Message d'erreur",
    "details": "Détails de l'erreur"
  }
}
```

## 📱 Interface utilisateur

### Écran d'inscription

L'écran d'inscription (`RegisterScreen.tsx`) inclut :
- Logo de l'application
- Titre "Inscription"
- Sous-titre "Créez votre compte"
- Formulaire avec validation en temps réel
- Bouton toggle pour afficher/masquer le mot de passe
- Messages d'erreur clairs
- Lien vers la page de connexion
- Design responsive (mobile, tablette, desktop)

### Responsive Design

L'écran d'inscription s'adapte à tous les appareils :
- **Mobile** : Formulaire en une colonne, espacements réduits
- **Tablette** : Formulaire optimisé pour l'écran moyen
- **Desktop** : Formulaire centré avec espacements confortables

## 🎯 Prochaines améliorations possibles

Pour améliorer l'expérience d'inscription, on pourrait ajouter :

1. **Vérification d'email** : Envoi d'un email de confirmation
2. **Force du mot de passe** : Indicateur de force du mot de passe
3. **Inscription sociale** : Google, Facebook, etc.
4. **Captcha** : Protection contre les bots
5. **Conditions d'utilisation** : Checkbox pour accepter les CGU
6. **Numéro de téléphone** : Optionnel pour les notifications WhatsApp
7. **Double authentification** : Option pour sécuriser davantage

## 📞 Support

En cas de problème lors de l'inscription :
1. Vérifier que tous les champs sont correctement remplis
2. Vérifier que l'email n'est pas déjà utilisé
3. Vérifier que le mot de passe respecte les critères
4. Vérifier que le backend est démarré et accessible
5. Consulter la console du navigateur pour les erreurs détaillées

---

**Note** : Ce guide décrit le processus d'inscription actuel. Pour toute modification ou amélioration, consultez la documentation technique dans les fichiers source.

