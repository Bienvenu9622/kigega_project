# Guide de Création de la Base de Données PostgreSQL

Ce guide explique comment créer la base de données PostgreSQL et toutes les tables nécessaires pour l'application Student Finance Tracker.

## Prérequis

1. **PostgreSQL installé** et en cours d'exécution
2. **pgAdmin installé** (optionnel, pour la gestion visuelle)
3. Les variables d'environnement configurées dans `.env`

## Configuration dans `.env`

Assurez-vous d'avoir ces variables dans votre fichier `backend/.env`:

```env
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_HOST=localhost
DB_PORT=5432
```

## Méthode 1 : Script Automatique (Recommandé)

### Étape 1 : Exécuter le script

Depuis le dossier `backend`, exécutez :

```bash
npm run create-db
```

Ou directement :

```bash
node src/scripts/create-database.js
```

### Ce que fait le script

1. ✅ Se connecte à PostgreSQL
2. ✅ Vérifie si la base de données existe
3. ✅ Crée la base de données si elle n'existe pas
4. ✅ Charge tous les modèles Sequelize
5. ✅ Configure les associations entre les modèles
6. ✅ Crée toutes les tables avec leurs colonnes, index et contraintes
7. ✅ Affiche un résumé des tables créées

### Tables créées

Le script crée automatiquement les tables suivantes :

1. **users** - Utilisateurs de l'application
2. **expenses** - Dépenses des utilisateurs
3. **categories** - Catégories de dépenses
4. **budgets** - Budgets des utilisateurs
5. **notification_settings** - Paramètres de notifications
6. **internal_messages** - Messages internes du système

## Méthode 2 : Création Manuelle dans pgAdmin

### Étape 1 : Créer la base de données

1. Ouvrez **pgAdmin**
2. Connectez-vous à votre serveur PostgreSQL
3. Clic droit sur **Databases** → **Create** → **Database**
4. Nommez-la : `student_finance_tracker`
5. Cliquez sur **Save**

### Étape 2 : Exécuter le script de synchronisation

Après avoir créé la base de données manuellement, vous pouvez synchroniser les tables :

```bash
npm run create-db
```

Le script détectera que la base existe et créera uniquement les tables.

## Vérification

### Dans pgAdmin

1. Ouvrez pgAdmin
2. Naviguez vers : **Servers** → **PostgreSQL** → **Databases** → **student_finance_tracker** → **Schemas** → **public** → **Tables**
3. Vous devriez voir toutes les tables listées

### Via le terminal

Vous pouvez vérifier les tables créées en exécutant :

```bash
npm run view-users
```

## Résolution de Problèmes

### Erreur : "database does not exist"

**Solution** : Le script crée automatiquement la base de données. Si l'erreur persiste, vérifiez :
- PostgreSQL est en cours d'exécution
- Les identifiants dans `.env` sont corrects
- L'utilisateur PostgreSQL a les droits de création de base de données

### Erreur : "permission denied"

**Solution** : Assurez-vous que l'utilisateur PostgreSQL spécifié dans `.env` a les droits nécessaires :

```sql
-- Dans psql ou pgAdmin, exécutez :
ALTER USER postgres CREATEDB;
```

### Erreur : "relation already exists"

**Solution** : Les tables existent déjà. Le script utilise `alter: true` pour mettre à jour les tables existantes sans les supprimer.

### Supprimer et recréer complètement

Si vous voulez tout recommencer :

1. Dans pgAdmin, supprimez la base de données `student_finance_tracker`
2. Relancez le script : `npm run create-db`

## Structure des Tables

### Table `users`
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String, Hashed)
- `first_name`, `last_name`
- `phone_number`, `whatsapp_number`
- `country`
- `google_id`, `provider`
- `role` (user/admin)
- `created_at`, `updated_at`

### Table `expenses`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `category_id` (UUID, Foreign Key → categories)
- `category_name` (String)
- `amount` (Decimal)
- `description` (Text)
- `date` (Date)
- `created_at`, `updated_at`

### Table `categories`
- `id` (UUID, Primary Key)
- `name` (String)
- `icon` (String)
- `color` (String)
- `user_id` (UUID, Foreign Key → users, nullable)
- `is_default` (Boolean)
- `is_active` (Boolean)
- `created_at`, `updated_at`

### Table `budgets`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `category_id` (UUID, Foreign Key → categories, nullable)
- `category_name` (String, nullable)
- `amount` (Decimal)
- `period` (Enum: weekly/monthly/yearly)
- `start_date`, `end_date` (Date)
- `description` (Text, nullable)
- `alert_threshold` (Integer)
- `is_global` (Boolean)
- `is_active` (Boolean)
- `created_at`, `updated_at`

### Table `notification_settings`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users, Unique)
- `whatsapp_number` (String, nullable)
- `daily_notifications`, `monthly_notifications`, `yearly_notifications` (Boolean)
- `budget_alerts` (Boolean)
- `daily_time`, `monthly_time`, `yearly_time` (Time)
- `budget_alert_threshold` (Integer)
- `timezone` (String)
- `language` (String)
- `is_active` (Boolean)
- `created_at`, `updated_at`

### Table `internal_messages`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users)
- `type` (Enum: weekly_report/daily_summary/budget_alert/system/info)
- `title` (String)
- `content` (Text)
- `is_read` (Boolean)
- `read_at` (Date, nullable)
- `metadata` (JSONB)
- `created_at`, `updated_at`

## Notes Importantes

- ⚠️ Le script utilise `alter: true` pour ne pas supprimer les données existantes
- ⚠️ Les tables sont créées avec des noms en snake_case (convention PostgreSQL)
- ⚠️ Toutes les tables ont des timestamps automatiques (`created_at`, `updated_at`)
- ⚠️ Les clés étrangères sont configurées avec `ON DELETE CASCADE` où approprié

## Prochaines Étapes

Une fois la base de données créée :

1. ✅ Vérifiez que toutes les tables sont présentes dans pgAdmin
2. ✅ Testez la connexion avec : `npm run start` (mode production)
3. ✅ Créez un utilisateur de test via l'interface d'inscription
4. ✅ Vérifiez les données avec : `npm run view-users`

## Support

Si vous rencontrez des problèmes, vérifiez :
- Les logs du script pour les erreurs détaillées
- La connexion PostgreSQL dans pgAdmin
- Les variables d'environnement dans `.env`

