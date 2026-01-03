# Mode Démonstration - Student Finance Tracker

## 🚨 Problème Identifié

Le backend ne peut pas se connecter à PostgreSQL car :
- PostgreSQL n'est pas installé
- Les identifiants de connexion sont incorrects
- La base de données n'existe pas

## 🔧 Solutions

### Option 1 : Installation PostgreSQL (Recommandée)

#### 1. Installer PostgreSQL
1. Télécharger depuis : https://www.postgresql.org/download/windows/
2. Installer avec les paramètres par défaut
3. Noter le mot de passe du superutilisateur `postgres`

#### 2. Créer la base de données
```sql
-- Se connecter à PostgreSQL
psql -U postgres

-- Créer la base de données
CREATE DATABASE student_finance_tracker;

-- Vérifier la création
\l
```

#### 3. Configurer le fichier .env
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe_postgres
```

### Option 2 : Mode Démonstration (Sans Base de Données)

Créons une version de démonstration qui fonctionne avec des données en mémoire :













