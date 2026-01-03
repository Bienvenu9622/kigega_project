# Student Finance Tracker - Backend API

API backend pour l'application Student Finance Tracker, développée avec Node.js, Express.js et PostgreSQL.

## 🚀 Fonctionnalités

- **Authentification JWT** : Inscription, connexion, gestion des profils
- **Gestion des dépenses** : CRUD complet avec catégorisation
- **Budgets intelligents** : Suivi en temps réel des budgets
- **Notifications WhatsApp** : Alertes personnalisées
- **Statistiques avancées** : Analyses et rapports détaillés
- **API RESTful** : Architecture moderne et scalable

## 🛠️ Technologies

- **Node.js** (v18+)
- **Express.js** - Framework web
- **PostgreSQL** - Base de données relationnelle
- **Sequelize** - ORM pour PostgreSQL
- **JWT** - Authentification
- **WhatsApp Business API** - Notifications
- **Node-cron** - Tâches programmées
- **Joi** - Validation des données

## 📋 Prérequis

- Node.js (v18 ou supérieur)
- PostgreSQL (v12 ou supérieur)
- npm ou yarn
- Compte WhatsApp Business (pour les notifications)

## 🔧 Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd backend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration de l'environnement**
```bash
cp env.example .env
# Éditer le fichier .env avec vos configurations
```

4. **Configuration de la base de données**
```bash
# Créer la base de données PostgreSQL
createdb student_finance_tracker

# Exécuter les migrations (à implémenter)
npm run migrate
```

5. **Démarrer le serveur**
```bash
# Mode développement
npm run dev

# Mode production
npm start
```

## 🔐 Configuration

### Variables d'environnement

| Variable | Description | Exemple |
|----------|-------------|---------|
| `NODE_ENV` | Environnement | `development` |
| `PORT` | Port du serveur | `3000` |
| `DB_HOST` | Hôte PostgreSQL | `localhost` |
| `DB_NAME` | Nom de la base | `student_finance_tracker` |
| `JWT_SECRET` | Clé secrète JWT | `your-secret-key` |
| `WHATSAPP_ACCESS_TOKEN` | Token WhatsApp | `your-token` |

### Base de données

Le schéma de base de données inclut les tables suivantes :

- **users** - Utilisateurs
- **expenses** - Dépenses
- **categories** - Catégories
- **budgets** - Budgets
- **notification_settings** - Paramètres de notification

## 📚 API Documentation

### Authentification

#### POST `/api/auth/register`
Inscription d'un nouvel utilisateur

```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### POST `/api/auth/login`
Connexion utilisateur

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Dépenses

#### GET `/api/expenses`
Récupérer les dépenses avec filtres

**Paramètres de requête :**
- `page` - Numéro de page (défaut: 1)
- `limit` - Nombre d'éléments par page (défaut: 20)
- `startDate` - Date de début (ISO)
- `endDate` - Date de fin (ISO)
- `categoryName` - Nom de la catégorie

#### POST `/api/expenses`
Créer une nouvelle dépense

```json
{
  "amount": 25.50,
  "categoryName": "Alimentation",
  "description": "Déjeuner",
  "date": "2024-01-15"
}
```

### Notifications

#### GET `/api/notifications/settings`
Récupérer les paramètres de notification

#### PUT `/api/notifications/settings`
Mettre à jour les paramètres de notification

```json
{
  "whatsappNumber": "+33123456789",
  "dailyNotifications": true,
  "monthlyNotifications": true,
  "budgetAlerts": true
}
```

## 🔔 Notifications WhatsApp

### Configuration

1. **Créer un compte WhatsApp Business**
2. **Configurer l'API WhatsApp Business**
3. **Obtenir les tokens d'accès**
4. **Configurer les variables d'environnement**

### Types de notifications

- **Quotidiennes** : Résumé des dépenses du jour
- **Mensuelles** : Bilan mensuel avec budget
- **Annuelles** : Rapport annuel complet
- **Alertes de budget** : Notifications de dépassement

## 🧪 Tests

```bash
# Exécuter tous les tests
npm test

# Tests avec couverture
npm run test:coverage

# Tests en mode watch
npm run test:watch
```

## 📊 Monitoring

### Health Check
```
GET /health
```

### Métriques
- Temps de réponse
- Taux d'erreur
- Utilisation de la base de données
- Statut des services externes

## 🚀 Déploiement

### Docker

```bash
# Construire l'image
docker build -t student-finance-tracker-api .

# Exécuter le conteneur
docker run -p 3000:3000 student-finance-tracker-api
```

### Heroku

```bash
# Déployer sur Heroku
git push heroku main
```

### AWS/GCP

Voir la documentation spécifique pour chaque plateforme.

## 🔒 Sécurité

- **HTTPS** obligatoire en production
- **Rate limiting** sur toutes les routes
- **Validation** stricte des données
- **Sanitisation** des entrées utilisateur
- **Headers** de sécurité (Helmet.js)

## 📝 Logs

Les logs sont structurés et incluent :
- Niveau de log
- Timestamp
- Message d'erreur
- Stack trace (en développement)
- Contexte de la requête

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :

- 📧 Email : support@studentfinancetracker.com
- 🐛 Issues : [GitHub Issues](https://github.com/your-repo/issues)
- 📖 Documentation : [Wiki](https://github.com/your-repo/wiki)

## 🔄 Changelog

### v1.0.0
- Authentification JWT
- CRUD des dépenses
- Notifications WhatsApp
- API RESTful complète
- Documentation complète













