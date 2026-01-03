# 🚀 Migration vers le Mode Production (PostgreSQL)

## 📋 Étapes pour Passer en Mode Production

### Étape 1: Installer PostgreSQL

#### Windows
1. **Télécharger PostgreSQL:**
   - Allez sur: https://www.postgresql.org/download/windows/
   - Téléchargez l'installateur Windows
   - Exécutez l'installateur

2. **Installation:**
   - Suivez l'assistant d'installation
   - **Important:** Notez le mot de passe que vous définissez pour l'utilisateur `postgres`
   - Port par défaut: `5432`
   - Installation locale: `localhost`

3. **Vérifier l'installation:**
   ```powershell
   psql --version
   ```

#### Alternative: Installation via Chocolatey
```powershell
choco install postgresql
```

---

### Étape 2: Créer la Base de Données

#### Option A: Via psql (Ligne de commande)

```powershell
# Se connecter à PostgreSQL
psql -U postgres

# Dans psql, exécutez:
CREATE DATABASE student_finance_tracker;

# Créer un utilisateur dédié (optionnel mais recommandé)
CREATE USER finance_user WITH PASSWORD 'votre_mot_de_passe_securise';
GRANT ALL PRIVILEGES ON DATABASE student_finance_tracker TO finance_user;

# Quitter psql
\q
```

#### Option B: Via pgAdmin (Interface graphique)

1. Ouvrez **pgAdmin** (installé avec PostgreSQL)
2. Connectez-vous au serveur PostgreSQL
3. Clic droit sur "Databases" → "Create" → "Database"
4. Nom: `student_finance_tracker`
5. Cliquez sur "Save"

---

### Étape 3: Configurer le Fichier .env

1. **Ouvrir le fichier `.env` dans `backend/.env`**

2. **Mettre à jour les variables de base de données:**

```env
# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe_postgres
```

**Important:** Remplacez `votre_mot_de_passe_postgres` par le mot de passe que vous avez défini lors de l'installation.

3. **Générer des clés JWT sécurisées:**

```env
# JWT Configuration
JWT_SECRET=une-cle-secrete-tres-longue-et-aleatoire-changez-moi
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=une-autre-cle-secrete-tres-longue-et-aleatoire
JWT_REFRESH_EXPIRE=30d
```

**Pour générer des clés sécurisées:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

4. **Configurer CORS (Frontend):**

```env
FRONTEND_URL=http://localhost:3001
CORS_ORIGIN=http://localhost:3001
```

---

### Étape 4: Tester la Connexion

```powershell
cd backend
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, { host: process.env.DB_HOST, port: process.env.DB_PORT, dialect: 'postgres' }); sequelize.authenticate().then(() => { console.log('✅ Connexion réussie!'); process.exit(0); }).catch(err => { console.error('❌ Erreur:', err.message); process.exit(1); });"
```

---

### Étape 5: Démarrer le Serveur de Production

```powershell
# Arrêter le serveur démo s'il tourne
# Puis démarrer le serveur de production
cd backend
npm start
```

Le serveur va:
1. ✅ Se connecter à PostgreSQL
2. ✅ Créer automatiquement les tables (si elles n'existent pas)
3. ✅ Synchroniser les modèles
4. ✅ Démarrer sur le port 3000

---

### Étape 6: Vérifier que ça Fonctionne

1. **Vérifier les logs du serveur:**
   ```
   ✅ Connexion à la base de données établie avec succès.
   ✅ Modèles de base de données synchronisés.
   🚀 Serveur démarré sur le port 3000
   ```

2. **Tester l'API:**
   ```powershell
   # Health check
   curl http://localhost:3000/health
   ```

3. **Créer un compte utilisateur:**
   - Ouvrez http://localhost:3001
   - Inscrivez-vous avec un nouvel email
   - Les données seront maintenant stockées dans PostgreSQL!

---

## 🔍 Vérification des Données

### Voir les utilisateurs enregistrés

```powershell
cd backend
npm run view-users
```

### Voir les données directement dans PostgreSQL

```powershell
psql -U postgres -d student_finance_tracker

# Lister les tables
\dt

# Voir les utilisateurs
SELECT id, email, first_name, last_name, created_at FROM users;

# Voir les dépenses
SELECT id, user_id, amount, category_name, description, date FROM expenses;

# Quitter
\q
```

---

## ⚠️ Résolution de Problèmes

### Erreur: "password authentication failed"

**Solution:**
1. Vérifiez le mot de passe dans `.env`
2. Testez la connexion manuellement:
   ```powershell
   psql -U postgres
   ```

### Erreur: "database does not exist"

**Solution:**
1. Créez la base de données:
   ```powershell
   psql -U postgres
   CREATE DATABASE student_finance_tracker;
   \q
   ```

### Erreur: "connection refused"

**Solution:**
1. Vérifiez que PostgreSQL est démarré:
   ```powershell
   # Windows
   Get-Service -Name postgresql*
   ```
2. Démarrez le service si nécessaire:
   ```powershell
   Start-Service postgresql-x64-XX
   ```

### Erreur: "port 5432 already in use"

**Solution:**
1. Vérifiez quel processus utilise le port:
   ```powershell
   netstat -ano | findstr :5432
   ```
2. Changez le port dans `.env` si nécessaire

---

## 📊 Comparaison Avant/Après

| Aspect | Mode Démo | Mode Production |
|--------|-----------|-----------------|
| **Stockage** | Mémoire RAM | PostgreSQL (disque) |
| **Persistance** | ❌ Non | ✅ Oui |
| **Sauvegarde** | ❌ Non | ✅ Oui |
| **Multi-utilisateurs** | ⚠️ Limité | ✅ Illimité |
| **Performance** | ⚡ Très rapide | ⚡ Rapide |
| **Redémarrage** | ❌ Données perdues | ✅ Données conservées |

---

## ✅ Checklist de Migration

- [ ] PostgreSQL installé
- [ ] Base de données `student_finance_tracker` créée
- [ ] Fichier `.env` configuré avec les bonnes valeurs
- [ ] Clés JWT générées et sécurisées
- [ ] Connexion à PostgreSQL testée
- [ ] Serveur de production démarré avec succès
- [ ] Tables créées automatiquement
- [ ] Test d'inscription d'un utilisateur réussi
- [ ] Données visibles dans PostgreSQL

---

## 🎯 Prochaines Étapes

Une fois en mode production:

1. **Sauvegardes régulières:**
   ```powershell
   pg_dump -U postgres student_finance_tracker > backup.sql
   ```

2. **Surveillance:**
   - Surveillez les logs du serveur
   - Vérifiez l'espace disque
   - Configurez des alertes

3. **Optimisation:**
   - Créez des index sur les colonnes fréquemment utilisées
   - Configurez le pooling de connexions
   - Optimisez les requêtes

---

## 📞 Support

Si vous rencontrez des problèmes:
1. Vérifiez les logs du serveur
2. Vérifiez les logs PostgreSQL
3. Consultez la documentation PostgreSQL
4. Vérifiez que tous les services sont démarrés

