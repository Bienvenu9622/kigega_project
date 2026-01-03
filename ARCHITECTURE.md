# Student Finance Tracker - Architecture

## 🏗️ Vue d'ensemble de l'architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Student Finance Tracker                      │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React)            │  Backend (Node.js/Express)      │
│  ┌─────────────────────────┐  │  ┌─────────────────────────────┐ │
│  │   Web App (React/TS)    │  │   REST API Server           │ │
│  │   - Authentication UI   │  │   - JWT Authentication        │ │
│  │   - Expense Management  │  │   - Expense CRUD              │ │
│  │   - Statistics & Charts │  │   - Budget Management         │ │
│  │   - Settings & Notifications │   - WhatsApp Integration     │ │
│  └─────────────────────────┘  │   - Cron Jobs                  │ │
│                               │   - Data Validation           │ │
│                               └─────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  External Services                                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  PostgreSQL     │  │  WhatsApp       │  │  Email Service  │ │
│  │  Database       │  │  Business API   │  │  (Optional)     │ │
│  │  - User Data    │  │  - Notifications│  │  - Alerts       │ │
│  │  - Expenses     │  │  - Messages     │  │  - Reports      │ │
│  │  - Categories   │  │  - Templates    │  │  - Updates      │ │
│  │  - Budgets      │  │  - Webhooks     │  │  - Reminders    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## 📱 Frontend Architecture (React/TypeScript)

### Structure des dossiers
```
frontend/src/
├── App.tsx                    # Point d'entrée de l'application
├── types/                     # Types TypeScript
│   └── index.ts
├── screens/                   # Écrans de l'application
│   ├── SplashScreen.tsx
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── HomeScreen.tsx
│   ├── ExpensesScreen.tsx
│   ├── AddEditExpenseScreen.tsx
│   ├── StatisticsScreen.tsx
│   └── SettingsScreen.tsx
├── components/               # Composants réutilisables
│   ├── Layout.tsx
│   ├── ExpenseCard.tsx
│   ├── BudgetProgressCard.tsx
│   └── QuickStatsCard.tsx
├── contexts/                 # Context API pour la gestion d'état
│   ├── AuthContext.tsx
│   └── ExpenseContext.tsx
├── services/                 # Services API
│   ├── api.ts
│   ├── authService.ts
│   └── expenseService.ts
└── index.tsx                 # Point d'entrée React
```

### Gestion d'état
- **Context API** : Gestion d'état globale (AuthContext, ExpenseContext)
- **Local Storage** : Persistance des tokens d'authentification
- **React Hooks** : useState, useEffect, useContext

### Navigation
- **React Router** : Navigation et routing
- **Protected Routes** : Routes protégées par authentification
- **Bottom Navigation** : Navigation principale avec Layout

### Technologies Frontend
- **React 19** : Framework UI
- **TypeScript** : Typage statique
- **React Router v7** : Routing
- **Axios** : Client HTTP
- **Recharts** : Graphiques et visualisations
- **date-fns** : Manipulation des dates

## 🔧 Backend Architecture (Node.js/Express)

### Structure des dossiers
```
backend/src/
├── server.js                 # Point d'entrée du serveur
├── models/                   # Modèles de données (Sequelize)
│   ├── index.js
│   ├── User.js
│   ├── Expense.js
│   ├── Category.js
│   ├── Budget.js
│   └── NotificationSettings.js
├── controllers/              # Contrôleurs de l'API
│   ├── authController.js
│   ├── expenseController.js
│   ├── budgetController.js
│   └── notificationController.js
├── routes/                   # Routes de l'API
│   ├── auth.js
│   ├── expenses.js
│   ├── budgets.js
│   └── notifications.js
├── middleware/               # Middlewares
│   ├── auth.js
│   └── errorHandler.js
├── services/                 # Services métier
│   ├── whatsappService.js
│   └── cronService.js
└── utils/                    # Utilitaires
    └── migrate.js
```

### Architecture des couches

#### 1. Couche de présentation (Routes)
- **Routes** : Définition des endpoints
- **Validation** : Validation des données d'entrée
- **Authentification** : Vérification des tokens JWT

#### 2. Couche de logique métier (Controllers)
- **Contrôleurs** : Logique métier
- **Validation** : Validation des données
- **Gestion d'erreurs** : Gestion des erreurs métier

#### 3. Couche d'accès aux données (Models)
- **Sequelize ORM** : Mapping objet-relationnel
- **Relations** : Associations entre modèles
- **Hooks** : Logique de données

#### 4. Couche de services (Services)
- **WhatsApp Service** : Intégration WhatsApp
- **Cron Service** : Tâches programmées
- **Email Service** : Notifications email

## 🗄️ Base de données (PostgreSQL)

### Schéma de données

#### Table `users`
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20),
    whatsapp_number VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table `expenses`
```sql
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    category_id UUID REFERENCES categories(id),
    category_name VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    tags JSON DEFAULT '[]',
    location VARCHAR(255),
    payment_method VARCHAR(20),
    is_deleted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table `categories`
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(10) NOT NULL DEFAULT '📦',
    color VARCHAR(7) NOT NULL DEFAULT '#95A5A6',
    user_id UUID REFERENCES users(id),
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table `budgets`
```sql
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    category_id UUID REFERENCES categories(id),
    category_name VARCHAR(100),
    amount DECIMAL(10,2) NOT NULL,
    period VARCHAR(10) NOT NULL DEFAULT 'monthly',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    alert_threshold INTEGER DEFAULT 80,
    is_global BOOLEAN DEFAULT false,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Table `notification_settings`
```sql
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id),
    whatsapp_number VARCHAR(20),
    daily_notifications BOOLEAN DEFAULT true,
    monthly_notifications BOOLEAN DEFAULT true,
    yearly_notifications BOOLEAN DEFAULT true,
    budget_alerts BOOLEAN DEFAULT true,
    daily_time TIME DEFAULT '20:00',
    monthly_time TIME DEFAULT '20:00',
    yearly_time TIME DEFAULT '20:00',
    budget_alert_threshold INTEGER DEFAULT 80,
    timezone VARCHAR(50) DEFAULT 'Europe/Paris',
    language VARCHAR(2) DEFAULT 'fr',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔄 Flux de données

### 1. Authentification
```
User → React App → API → JWT Token → Local Storage
```

### 2. Création de dépense
```
User Input → React Form → API Validation → Database → Response → UI Update
```

### 3. Notifications WhatsApp
```
Cron Job → Database Query → WhatsApp API → User Phone
```

## 🔐 Sécurité

### Frontend
- **Validation locale** : Validation des formulaires
- **Chiffrement** : Stockage sécurisé des tokens (localStorage)
- **HTTPS** : Communication sécurisée
- **Protected Routes** : Routes protégées par authentification

### Backend
- **JWT** : Authentification stateless
- **Rate Limiting** : Protection contre les abus
- **Validation** : Validation stricte des données
- **Helmet** : Headers de sécurité
- **CORS** : Configuration des origines

## 📊 Performance

### Frontend
- **Code Splitting** : Chargement à la demande
- **Caching** : Mise en cache des données via Context API
- **Optimization** : Optimisation des composants React
- **Lazy Loading** : Chargement paresseux des routes

### Backend
- **Connection Pooling** : Pool de connexions DB
- **Indexing** : Index de base de données
- **Caching** : Cache Redis (optionnel)
- **Compression** : Compression des réponses

## 🔔 Notifications

### Types de notifications
1. **Quotidiennes** : Résumé des dépenses du jour
2. **Mensuelles** : Bilan mensuel avec budget
3. **Annuelles** : Rapport annuel complet
4. **Alertes** : Notifications de dépassement

### Flux de notification
```
Cron Trigger → Database Query → Message Generation → WhatsApp API → User
```

## 🚀 Déploiement

### Frontend
- **Build** : `npm run build` pour production
- **Static Hosting** : Netlify, Vercel, GitHub Pages
- **Docker** : Containerisation (optionnel)
- **CDN** : Distribution de contenu statique

### Backend
- **Docker** : Containerisation
- **Heroku** : Déploiement cloud
- **AWS/GCP** : Infrastructure cloud
- **PM2** : Gestion des processus

## 📈 Monitoring

### Métriques
- **Performance** : Temps de réponse API
- **Erreurs** : Taux d'erreur
- **Utilisation** : CPU, mémoire, disque
- **Base de données** : Requêtes lentes

### Logs
- **Structured Logging** : Logs structurés
- **Error Tracking** : Suivi des erreurs
- **Audit Trail** : Traçabilité des actions

## 🔄 CI/CD

### Pipeline
1. **Code Push** → GitHub
2. **Tests** → Jest/React Testing Library
3. **Build** → Docker/React Build
4. **Deploy** → Production
5. **Monitor** → Health Checks

## 📚 Documentation

### API Documentation
- **Swagger/OpenAPI** : Documentation interactive
- **Postman** : Collection d'API
- **Examples** : Exemples d'utilisation

### Code Documentation
- **JSDoc** : Documentation JavaScript
- **TypeScript** : Typage et documentation
- **README** : Guides d'utilisation

---

Cette architecture garantit une application scalable, maintenable et performante pour la gestion des finances étudiantes avec des notifications WhatsApp personnalisées.
