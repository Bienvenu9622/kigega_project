# 💾 Guide de Stockage des Données

## 📊 Vue d'Ensemble

L'application utilise **deux modes de stockage** selon l'environnement :

1. **Mode Démo** : Stockage en mémoire (temporaire, pour tests)
2. **Mode Production** : PostgreSQL (base de données relationnelle persistante)

---

## 🔄 Mode Actuel : Démo (En Mémoire)

### Fichier: `backend/src/demo-server-secure.js`

**Stockage:** Variables JavaScript en mémoire  
**Persistance:** ❌ Aucune - Les données sont perdues au redémarrage

```javascript
// Données stockées en mémoire
let users = [
  {
    id: '1',
    email: 'demo@student.com',
    firstName: 'Étudiant',
    lastName: 'Démo',
    // ...
  }
];

let expenses = [
  {
    id: '1',
    userId: '1',
    amount: 15.50,
    category: 'Alimentation',
    // ...
  }
];
```

**Caractéristiques:**
- ✅ Rapide (pas de requêtes DB)
- ✅ Simple pour les tests
- ❌ Données perdues au redémarrage
- ❌ Pas de persistance
- ❌ Limité à un seul serveur

**Utilisation:**
```bash
node backend/src/demo-server-secure.js
```

---

## 🗄️ Mode Production : PostgreSQL

### Base de Données: PostgreSQL

**Stockage:** Base de données relationnelle PostgreSQL  
**Persistance:** ✅ Complète - Données sauvegardées sur disque  
**ORM:** Sequelize (Object-Relational Mapping)

### Structure de la Base de Données

#### 1. Table `users` (Utilisateurs)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  phone_number VARCHAR(20),
  whatsapp_number VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Champs:**
- `id`: UUID unique
- `email`: Email de l'utilisateur (unique)
- `password`: Mot de passe hashé avec bcrypt
- `first_name`, `last_name`: Nom et prénom
- `phone_number`, `whatsapp_number`: Numéros de téléphone
- `is_active`: Compte actif ou désactivé
- `email_verified`: Email vérifié ou non
- `created_at`, `updated_at`: Timestamps automatiques

#### 2. Table `expenses` (Dépenses)
```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  category_id UUID REFERENCES categories(id),
  category_name VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  tags TEXT[],
  location VARCHAR(255),
  payment_method VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Champs:**
- `id`: UUID unique
- `user_id`: Référence à l'utilisateur (foreign key)
- `category_id`: Référence à la catégorie (optionnel)
- `category_name`: Nom de la catégorie
- `amount`: Montant (DECIMAL avec 2 décimales)
- `description`: Description de la dépense
- `date`: Date de la dépense
- `tags`: Tableau de tags (TEXT[])
- `location`: Localisation (optionnel)
- `payment_method`: Méthode de paiement
- `created_at`, `updated_at`: Timestamps

#### 3. Table `categories` (Catégories)
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(10),
  color VARCHAR(7),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Champs:**
- `id`: UUID unique
- `user_id`: NULL pour catégories par défaut, UUID pour catégories personnalisées
- `name`: Nom de la catégorie
- `icon`: Emoji ou icône
- `color`: Code couleur hexadécimal
- `is_default`: Catégorie par défaut ou personnalisée

#### 4. Table `budgets` (Budgets)
```sql
CREATE TABLE budgets (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  category_id UUID REFERENCES categories(id),
  amount DECIMAL(10, 2) NOT NULL,
  period VARCHAR(20) NOT NULL, -- 'monthly', 'yearly'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_global BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 5. Table `notification_settings` (Paramètres de Notification)
```sql
CREATE TABLE notification_settings (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  whatsapp_number VARCHAR(20),
  daily_notifications BOOLEAN DEFAULT true,
  monthly_notifications BOOLEAN DEFAULT true,
  yearly_notifications BOOLEAN DEFAULT true,
  budget_alerts BOOLEAN DEFAULT true,
  daily_time TIME,
  monthly_time TIME,
  yearly_time TIME,
  budget_alert_threshold INTEGER DEFAULT 80,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Relations entre Tables

```
users (1) ──< (N) expenses
users (1) ──< (N) budgets
users (1) ──< (1) notification_settings
categories (1) ──< (N) expenses
categories (1) ──< (N) budgets
```

**Explication:**
- Un utilisateur peut avoir plusieurs dépenses
- Un utilisateur peut avoir plusieurs budgets
- Un utilisateur a un seul paramètre de notification
- Une catégorie peut être utilisée par plusieurs dépenses
- Une catégorie peut être utilisée par plusieurs budgets

---

## 🔧 Configuration de la Base de Données

### Fichier: `backend/.env`

```env
# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=your-secure-password
```

### Fichier: `backend/src/models/index.js`

```javascript
const sequelize = new Sequelize(
  process.env.DB_NAME || 'student_finance_tracker',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    pool: {
      max: 5,        // Maximum de connexions
      min: 0,        // Minimum de connexions
      acquire: 30000, // Temps max pour acquérir une connexion
      idle: 10000    // Temps max avant libération
    }
  }
);
```

---

## 🚀 Migration du Mode Démo vers Production

### Étape 1: Installer PostgreSQL

**Windows:**
```bash
# Télécharger depuis https://www.postgresql.org/download/windows/
# Installer PostgreSQL
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

### Étape 2: Créer la Base de Données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE student_finance_tracker;

# Créer un utilisateur (optionnel)
CREATE USER finance_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE student_finance_tracker TO finance_user;

# Quitter
\q
```

### Étape 3: Configurer les Variables d'Environnement

```bash
cd backend
cp env.example .env
```

Éditer `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=your-secure-password
```

### Étape 4: Synchroniser les Modèles

```bash
# Le serveur créera automatiquement les tables au démarrage
npm start
# ou
npm run dev
```

**Fichier:** `backend/src/server.js` (lignes 74-78)
```javascript
// Synchronisation des modèles (en développement)
if (process.env.NODE_ENV !== 'production') {
  await sequelize.sync({ alter: true });
  console.log('✅ Modèles de base de données synchronisés.');
}
```

### Étape 5: Utiliser le Serveur de Production

```bash
# Au lieu de demo-server-secure.js
node backend/src/server.js
```

---

## 📊 Avantages du Mode Production (PostgreSQL)

### ✅ Persistance
- Les données sont sauvegardées sur disque
- Survit aux redémarrages du serveur
- Sauvegardes possibles

### ✅ Scalabilité
- Supporte plusieurs utilisateurs simultanés
- Transactions ACID (Atomicité, Cohérence, Isolation, Durabilité)
- Index pour performances

### ✅ Sécurité
- Contrôle d'accès granulaire
- Chiffrement possible
- Sauvegardes chiffrées

### ✅ Relations
- Foreign keys pour intégrité référentielle
- Jointures efficaces
- Requêtes complexes

### ✅ Fonctionnalités Avancées
- Triggers
- Vues
- Procédures stockées
- Full-text search

---

## 🔄 Comparaison des Modes

| Caractéristique | Mode Démo (Mémoire) | Mode Production (PostgreSQL) |
|----------------|---------------------|------------------------------|
| **Persistance** | ❌ Non | ✅ Oui |
| **Performance** | ⚡ Très rapide | ⚡ Rapide (avec index) |
| **Scalabilité** | ❌ Limité | ✅ Excellente |
| **Sécurité** | ⚠️ Basique | ✅ Avancée |
| **Backup** | ❌ Impossible | ✅ Facile |
| **Multi-utilisateurs** | ⚠️ Limité | ✅ Illimité |
| **Transactions** | ❌ Non | ✅ Oui (ACID) |
| **Complexité** | ✅ Simple | ⚠️ Moyenne |

---

## 📝 Exemple d'Utilisation avec Sequelize

### Créer une Dépense

```javascript
const { Expense, User } = require('./models');

// Créer une dépense
const expense = await Expense.create({
  userId: user.id,
  categoryName: 'Alimentation',
  amount: 15.50,
  description: 'Déjeuner',
  date: new Date()
});

// Récupérer avec relations
const expenseWithUser = await Expense.findByPk(expense.id, {
  include: [
    { model: User, as: 'user' },
    { model: Category, as: 'category' }
  ]
});
```

### Requêtes Avancées

```javascript
// Dépenses d'un utilisateur avec pagination
const expenses = await Expense.findAndCountAll({
  where: { userId: user.id },
  limit: 20,
  offset: 0,
  order: [['date', 'DESC']],
  include: [{ model: Category, as: 'category' }]
});

// Statistiques par catégorie
const stats = await Expense.findAll({
  where: { userId: user.id },
  attributes: [
    'categoryName',
    [sequelize.fn('SUM', sequelize.col('amount')), 'total']
  ],
  group: ['categoryName']
});
```

---

## 🔐 Sécurité des Données

### Hashage des Mots de Passe
```javascript
const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash(password, 12);
```

### Validation des Données
- Joi pour validation côté serveur
- Contraintes de base de données (NOT NULL, UNIQUE, etc.)
- Types de données stricts (DECIMAL, UUID, etc.)

### Sauvegardes
```bash
# Sauvegarde PostgreSQL
pg_dump -U postgres student_finance_tracker > backup.sql

# Restauration
psql -U postgres student_finance_tracker < backup.sql
```

---

## 📈 Recommandations

### Pour le Développement
- Utiliser le mode démo pour les tests rapides
- Utiliser PostgreSQL pour tester les fonctionnalités complètes

### Pour la Production
- ✅ **TOUJOURS** utiliser PostgreSQL
- ✅ Configurer des sauvegardes automatiques
- ✅ Utiliser un pool de connexions
- ✅ Monitorer les performances
- ✅ Configurer la réplication pour haute disponibilité

---

## 🎯 Conclusion

**Mode Actuel (Démo):**
- Stockage en mémoire
- Pour tests et développement
- Données perdues au redémarrage

**Mode Production:**
- PostgreSQL avec Sequelize
- Persistance complète
- Scalable et sécurisé
- Prêt pour la production

**Pour passer en production:**
1. Installer PostgreSQL
2. Créer la base de données
3. Configurer `.env`
4. Utiliser `server.js` au lieu de `demo-server-secure.js`

