# 💾 Guide de Stockage des Données Utilisateur

## 📊 Vue d'Ensemble

L'application utilise **deux modes de stockage** selon l'environnement :

1. **Mode Démo** (actuellement actif) : Stockage en mémoire (temporaire)
2. **Mode Production** : PostgreSQL (base de données persistante)

---

## 🔄 Mode Actuel : DÉMO (En Mémoire)

### 📍 Fichier: `backend/src/demo-server-secure.js`

**Type de stockage:** Variables JavaScript en mémoire  
**Persistance:** ❌ **Aucune** - Les données sont perdues au redémarrage du serveur

### Structure des Données

#### 1. Tableau `users` (Utilisateurs)
```javascript
let users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    password: 'hashé_avec_bcrypt',
    phoneNumber: '+25712345678',
    whatsappNumber: '+25712345678',
    country: 'BI', // Burundi par défaut
    createdAt: new Date(),
    updatedAt: new Date()
  }
];
```

**Comment ça fonctionne:**
- Chaque nouvel utilisateur est ajouté au tableau `users`
- L'ID est généré automatiquement (UUID ou incrémental)
- Le mot de passe est hashé avec bcrypt avant stockage
- Les données restent en mémoire RAM tant que le serveur tourne

#### 2. Tableau `expenses` (Dépenses)
```javascript
let expenses = [
  {
    id: '1',
    userId: '1', // Référence à l'utilisateur
    amount: 15.50,
    category: 'Alimentation',
    description: 'Déjeuner au restaurant',
    date: '2024-01-15',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];
```

**Séparation des données par utilisateur:**
- Chaque dépense contient un `userId` qui identifie le propriétaire
- Lors de la récupération, le backend filtre par `userId` :
  ```javascript
  const userExpenses = expenses.filter(
    exp => String(exp.userId) === String(req.user.id)
  );
  ```

### ✅ Avantages du Mode Démo
- ✅ Rapide (pas de requêtes base de données)
- ✅ Simple pour les tests et démonstrations
- ✅ Pas besoin de configurer PostgreSQL
- ✅ Idéal pour le développement

### ❌ Inconvénients du Mode Démo
- ❌ **Données perdues au redémarrage** du serveur
- ❌ Pas de persistance sur disque
- ❌ Limité à un seul serveur (pas de clustering)
- ❌ Pas de sauvegarde automatique
- ❌ Données partagées en mémoire (risque de collision)

### 🔐 Sécurité en Mode Démo
- ✅ Authentification JWT (tokens)
- ✅ Mots de passe hashés avec bcrypt
- ✅ Protection CSRF
- ✅ Rate limiting
- ✅ Validation des données (Joi)

---

## 🗄️ Mode Production : PostgreSQL

### 📍 Fichier: `backend/src/server.js`

**Type de stockage:** Base de données relationnelle PostgreSQL  
**Persistance:** ✅ **Complète** - Données sauvegardées sur disque  
**ORM:** Sequelize (Object-Relational Mapping)

### Structure de la Base de Données

#### 1. Table `users` (Utilisateurs)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  phone_number VARCHAR(20),
  whatsapp_number VARCHAR(20),
  country VARCHAR(2) DEFAULT 'BI',
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Champs importants:**
- `id`: UUID unique pour chaque utilisateur
- `email`: Email unique (contrainte UNIQUE)
- `password`: Hash bcrypt du mot de passe
- `country`: Code pays (2 lettres, ex: 'BI' pour Burundi)
- `created_at`, `updated_at`: Timestamps automatiques

#### 2. Table `expenses` (Dépenses)
```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_name VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  tags JSON DEFAULT '[]',
  location VARCHAR(255),
  payment_method VARCHAR(50),
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Séparation par utilisateur:**
- `user_id`: Clé étrangère (Foreign Key) vers `users(id)`
- `ON DELETE CASCADE`: Si un utilisateur est supprimé, ses dépenses sont aussi supprimées
- Les requêtes filtrent automatiquement par `user_id`:
  ```javascript
  const expenses = await Expense.findAll({
    where: { userId: req.user.id }
  });
  ```

#### 3. Table `notification_settings` (Paramètres de notifications)
```sql
CREATE TABLE notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  daily_notifications BOOLEAN DEFAULT true,
  weekly_notifications BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### ✅ Avantages du Mode Production
- ✅ **Persistance complète** - Données sauvegardées sur disque
- ✅ **Sauvegardes** possibles (backup PostgreSQL)
- ✅ **Scalabilité** - Support de plusieurs serveurs
- ✅ **Intégrité référentielle** - Contraintes de clés étrangères
- ✅ **Transactions** - Opérations atomiques
- ✅ **Requêtes complexes** - Jointures, agrégations
- ✅ **Indexation** - Performances optimisées

### 🔐 Sécurité en Mode Production
- ✅ Mots de passe hashés (bcrypt, 12 rounds)
- ✅ Authentification JWT
- ✅ Protection CSRF
- ✅ Rate limiting
- ✅ Validation des données
- ✅ Protection SQL injection (via Sequelize)
- ✅ Connexions sécurisées (SSL/TLS)

---

## 🔄 Comment Changer de Mode

### Actuellement en Mode Démo
```bash
# Backend en mode démo
cd backend
npm run demo:secure
```

### Passer en Mode Production
```bash
# 1. Installer PostgreSQL
# 2. Créer la base de données
createdb student_finance_tracker

# 3. Configurer les variables d'environnement (.env)
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_HOST=localhost
DB_PORT=5432

# 4. Lancer les migrations
cd backend
npm run migrate

# 5. Démarrer le serveur production
npm start
```

---

## 📊 Comparaison des Modes

| Caractéristique | Mode Démo | Mode Production |
|----------------|----------|-----------------|
| **Stockage** | Mémoire RAM | PostgreSQL (disque) |
| **Persistance** | ❌ Non | ✅ Oui |
| **Sauvegarde** | ❌ Non | ✅ Oui |
| **Performance** | ⚡ Très rapide | ⚡ Rapide |
| **Scalabilité** | ❌ Un seul serveur | ✅ Plusieurs serveurs |
| **Sécurité** | ✅ Bonne | ✅ Excellente |
| **Complexité** | ✅ Simple | ⚠️ Moyenne |
| **Données après redémarrage** | ❌ Perdues | ✅ Conservées |

---

## 🔍 Comment Vérifier le Mode Actuel

### Vérifier les utilisateurs enregistrés

**Mode Démo:**
```bash
cd backend
npm run view-users-demo
```

**Mode Production:**
```bash
cd backend
npm run view-users
```

---

## 💡 Recommandations

### Pour le Développement
- ✅ Utilisez le **Mode Démo** pour tester rapidement
- ✅ Pas besoin de configurer PostgreSQL
- ✅ Redémarrage rapide

### Pour la Production
- ✅ Utilisez le **Mode Production** avec PostgreSQL
- ✅ Configurez des sauvegardes régulières
- ✅ Utilisez un serveur PostgreSQL dédié
- ✅ Configurez la réplication pour la haute disponibilité

---

## 📝 Résumé

**Actuellement, l'application utilise le Mode Démo:**
- Les données sont stockées en **mémoire RAM**
- Chaque utilisateur est identifié par un `id` unique
- Les dépenses sont liées aux utilisateurs via `userId`
- Les données sont **perdues au redémarrage** du serveur
- Idéal pour les tests et démonstrations

**Pour une utilisation en production:**
- Passez au **Mode Production** avec PostgreSQL
- Les données seront **persistantes** sur disque
- Sauvegardes automatiques possibles
- Support de plusieurs utilisateurs simultanés

