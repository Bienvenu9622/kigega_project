# Guide : Comment voir les données des utilisateurs inscrits

## 📋 Méthodes pour consulter les utilisateurs

Il existe plusieurs façons de voir les données des personnes inscrites dans l'application FinanceTracker :

---

## 🔧 Méthode 1 : Script Node.js (Recommandé)

### Pour le mode Production (PostgreSQL)

Un script a été créé pour visualiser facilement tous les utilisateurs :

```bash
node backend/src/scripts/view-users.js
```

**Ce script affiche :**
- ✅ Statistiques globales (total, actifs, vérifiés, etc.)
- ✅ Liste complète des utilisateurs avec toutes leurs informations
- ✅ Dernière connexion
- ✅ Date d'inscription
- ✅ Statut (actif/inactif, email vérifié)

**Exemple de sortie :**
```
📊 STATISTIQUES DES UTILISATEURS
══════════════════════════════════════════════════════
Total d'utilisateurs: 5
Utilisateurs actifs: 5
Utilisateurs vérifiés: 3
Nouveaux utilisateurs (30 jours): 2
...

👥 LISTE DES UTILISATEURS
══════════════════════════════════════════════════════

1. Jean Dupont
   📧 Email: jean.dupont@example.com
   🆔 ID: 123e4567-e89b-12d3-a456-426614174000
   📱 Téléphone: +33123456789
   ✅ Actif: Oui
   ✉️  Email vérifié: Oui
   🕐 Dernière connexion: 15/01/2024 14:30:00
   📅 Inscrit le: 10/01/2024 09:15:00
   ...
```

### Pour le mode Démo (Mémoire)

```bash
node backend/src/scripts/view-users-demo.js
```

**Note :** En mode démo, les utilisateurs sont stockés en mémoire et ne sont pas persistés.

---

## 🗄️ Méthode 2 : Accès direct à la base de données PostgreSQL

### Via psql (ligne de commande)

```bash
# Se connecter à PostgreSQL
psql -U postgres -d student_finance_tracker

# Afficher tous les utilisateurs
SELECT id, email, first_name, last_name, phone_number, 
       whatsapp_number, is_active, email_verified, 
       last_login, created_at, updated_at 
FROM users 
ORDER BY created_at DESC;

# Compter les utilisateurs
SELECT COUNT(*) as total_users FROM users;

# Statistiques
SELECT 
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE is_active = true) as actifs,
  COUNT(*) FILTER (WHERE email_verified = true) as verifies,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as nouveaux
FROM users;
```

### Via un client graphique (pgAdmin, DBeaver, etc.)

1. Connectez-vous à votre base de données PostgreSQL
2. Naviguez vers la table `users`
3. Visualisez les données dans l'interface graphique

---

## 🌐 Méthode 3 : API Admin (À implémenter)

### Endpoint pour lister les utilisateurs

**Route :** `GET /api/admin/users`

**Authentification :** Requiert un token JWT avec rôle admin

**Exemple de requête :**
```bash
curl -X GET http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "email": "jean.dupont@example.com",
        "firstName": "Jean",
        "lastName": "Dupont",
        "phoneNumber": "+33123456789",
        "whatsappNumber": "+33123456789",
        "isActive": true,
        "lastLogin": "2024-01-15T14:30:00.000Z",
        "emailVerified": true,
        "createdAt": "2024-01-10T09:15:00.000Z",
        "updatedAt": "2024-01-15T14:30:00.000Z"
      }
    ],
    "total": 1
  }
}
```

### Endpoint pour les statistiques

**Route :** `GET /api/admin/users/stats`

**Réponse :**
```json
{
  "success": true,
  "data": {
    "totalUsers": 10,
    "activeUsers": 8,
    "verifiedUsers": 6,
    "recentUsers": 3,
    "inactiveUsers": 2,
    "unverifiedUsers": 4
  }
}
```

---

## 📱 Méthode 4 : Mode Démo (Mémoire)

En mode démo, les utilisateurs sont stockés dans un tableau JavaScript en mémoire.

### Accès via le code

Dans `backend/src/demo-server-secure.js`, les utilisateurs sont dans la variable `users` :

```javascript
let users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    // ...
  }
];
```

**Note importante :** 
- En mode démo, les nouvelles inscriptions ne créent pas de nouveaux utilisateurs
- Toutes les inscriptions retournent le même utilisateur de démo
- Les données sont perdues au redémarrage du serveur

---

## 🔐 Sécurité et Confidentialité

⚠️ **Important :** Les données utilisateurs sont sensibles !

### Bonnes pratiques :

1. **Ne jamais exposer les mots de passe**
   - Les mots de passe sont hashés avec bcrypt
   - Ils ne sont jamais retournés dans les réponses API

2. **Authentification requise**
   - Les endpoints admin nécessitent une authentification
   - Seuls les administrateurs peuvent accéder aux listes d'utilisateurs

3. **Protection des données personnelles**
   - Respecter le RGPD
   - Ne pas partager les données utilisateurs
   - Loguer uniquement les informations nécessaires

4. **Accès à la base de données**
   - Limiter l'accès à la base de données
   - Utiliser des credentials sécurisés
   - Ne pas exposer les credentials dans le code

---

## 🛠️ Configuration

### Variables d'environnement requises

Pour le mode production, assurez-vous d'avoir configuré :

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
```

### Vérifier la connexion

```bash
# Tester la connexion à la base de données
node -e "require('./backend/src/models').sequelize.authenticate().then(() => console.log('✅ Connexion OK')).catch(e => console.error('❌ Erreur:', e.message))"
```

---

## 📊 Données disponibles

Pour chaque utilisateur, vous pouvez voir :

- ✅ **Identité** : Prénom, Nom
- ✅ **Contact** : Email, Téléphone, WhatsApp
- ✅ **Statut** : Actif/Inactif, Email vérifié
- ✅ **Activité** : Dernière connexion
- ✅ **Dates** : Date d'inscription, Dernière modification
- ✅ **Identifiant** : UUID unique

**Données non disponibles (sécurité) :**
- ❌ Mot de passe (hashé, jamais exposé)
- ❌ Tokens de vérification
- ❌ Tokens de réinitialisation

---

## 🚀 Utilisation rapide

### Voir les utilisateurs maintenant

1. **Mode Production :**
   ```bash
   cd "C:\Users\Bienvenu NKURUNZIZA\OneDrive\Documents\Finance project"
   node backend/src/scripts/view-users.js
   ```

2. **Mode Démo :**
   ```bash
   node backend/src/scripts/view-users-demo.js
   ```

### Ajouter au package.json

Pour faciliter l'utilisation, ajoutez ces scripts dans `backend/package.json` :

```json
{
  "scripts": {
    "view-users": "node src/scripts/view-users.js",
    "view-users-demo": "node src/scripts/view-users-demo.js"
  }
}
```

Puis utilisez :
```bash
npm run view-users
npm run view-users-demo
```

---

## 💡 Conseils

1. **Pour le développement :** Utilisez le script Node.js
2. **Pour la production :** Utilisez l'API admin avec authentification
3. **Pour l'analyse :** Utilisez des requêtes SQL directes
4. **Pour le debug :** Vérifiez les logs du serveur

---

## ❓ Problèmes courants

### "Erreur de connexion à la base de données"
- Vérifiez que PostgreSQL est démarré
- Vérifiez les variables d'environnement
- Vérifiez que la base de données existe

### "Aucun utilisateur trouvé"
- En mode démo, c'est normal (utilisateur unique)
- En mode production, vérifiez que des utilisateurs se sont inscrits

### "Permission denied"
- Vérifiez les permissions de la base de données
- Vérifiez les credentials

---

**Note :** Ce guide décrit les méthodes pour accéder aux données utilisateurs. Assurez-vous de respecter la confidentialité et les réglementations en vigueur (RGPD, etc.).

