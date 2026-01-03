# 🚀 Passer en Mode Production - Guide Rapide

## 📋 Étapes pour Passer en Mode Production

### Étape 1 : Installer PostgreSQL

PostgreSQL n'est pas encore installé sur votre système. Voici comment l'installer :

#### Option A : Installation Windows (Recommandé)

1. **Téléchargez PostgreSQL :**
   - Allez sur : https://www.postgresql.org/download/windows/
   - Cliquez sur "Download the installer"
   - Téléchargez la version pour Windows

2. **Installez PostgreSQL :**
   - Exécutez l'installateur téléchargé
   - Suivez l'assistant d'installation
   - **IMPORTANT :** Notez le mot de passe que vous définissez pour l'utilisateur `postgres`
   - Port par défaut : `5432` (laissez par défaut)
   - Installation locale : `localhost`

3. **Vérifiez l'installation :**
   - Ouvrez PowerShell
   - Exécutez : `psql --version`
   - Vous devriez voir la version de PostgreSQL

#### Option B : Installation via Chocolatey (Si vous avez Chocolatey)

```powershell
choco install postgresql
```

---

### Étape 2 : Créer la Base de Données

Une fois PostgreSQL installé :

1. **Ouvrez PowerShell**

2. **Connectez-vous à PostgreSQL :**
   ```powershell
   psql -U postgres
   ```
   (Entrez le mot de passe que vous avez défini lors de l'installation)

3. **Créez la base de données :**
   ```sql
   CREATE DATABASE student_finance_tracker;
   ```

4. **Vérifiez que la base existe :**
   ```sql
   \l
   ```
   (Vous devriez voir `student_finance_tracker` dans la liste)

5. **Quittez psql :**
   ```sql
   \q
   ```

---

### Étape 3 : Configurer le Fichier .env

1. **Ouvrez le fichier `backend/.env`**

2. **Mettez à jour ces variables :**

```env
# Mode Production
NODE_ENV=production

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_finance_tracker
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe_postgres
```

**⚠️ Important :** Remplacez `votre_mot_de_passe_postgres` par le mot de passe que vous avez défini lors de l'installation de PostgreSQL.

3. **Générez des clés JWT sécurisées :**

Ouvrez un terminal et exécutez :
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copiez le résultat et remplacez dans `.env` :
```env
JWT_SECRET=le_resultat_copié_ici
```

Générez aussi un `JWT_REFRESH_SECRET` :
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Et dans `.env` :
```env
JWT_REFRESH_SECRET=le_deuxième_résultat_copié_ici
```

---

### Étape 4 : Utiliser le Script d'Aide (Recommandé)

Le projet inclut un script qui vous aide à configurer tout automatiquement :

```bash
cd backend
npm run setup-production
```

Ce script va :
- ✅ Vérifier que PostgreSQL est accessible
- ✅ Vérifier/créer la base de données
- ✅ Vérifier le fichier `.env`
- ✅ Générer les clés JWT si nécessaire
- ✅ Tester la connexion

---

### Étape 5 : Démarrer le Serveur de Production

1. **Arrêtez le serveur démo** (s'il tourne) : Ctrl+C

2. **Démarrez le serveur de production :**
   ```bash
   cd backend
   npm start
   ```

3. **Vérifiez les logs :**
   Vous devriez voir :
   ```
   ✅ Connexion à la base de données établie avec succès.
   ✅ Modèles de base de données synchronisés.
   🚀 Serveur démarré sur le port 3000
   ```

---

### Étape 6 : Tester

1. **Ouvrez http://localhost:3001**

2. **Inscrivez-vous** avec un nouvel email

3. **Les données seront maintenant stockées dans PostgreSQL !**

4. **Vérifiez les données :**
   ```bash
   cd backend
   npm run view-users
   ```

---

## ✅ Checklist de Migration

- [ ] PostgreSQL installé
- [ ] Base de données `student_finance_tracker` créée
- [ ] Fichier `.env` configuré avec :
  - [ ] `DB_HOST=localhost`
  - [ ] `DB_PORT=5432`
  - [ ] `DB_NAME=student_finance_tracker`
  - [ ] `DB_USER=postgres`
  - [ ] `DB_PASSWORD=votre_mot_de_passe`
  - [ ] `JWT_SECRET` généré
  - [ ] `JWT_REFRESH_SECRET` généré
- [ ] Script `setup-production` exécuté (optionnel mais recommandé)
- [ ] Serveur de production démarré avec succès
- [ ] Test d'inscription d'un utilisateur réussi

---

## ⚠️ Résolution de Problèmes

### Erreur : "psql n'est pas reconnu"

**Solution :** PostgreSQL n'est pas installé ou n'est pas dans le PATH.
- Installez PostgreSQL (voir Étape 1)
- Redémarrez PowerShell après l'installation

### Erreur : "password authentication failed"

**Solution :** Le mot de passe dans `.env` est incorrect.
- Vérifiez le mot de passe que vous avez défini lors de l'installation
- Testez la connexion : `psql -U postgres`

### Erreur : "database does not exist"

**Solution :** La base de données n'a pas été créée.
- Créez-la : `psql -U postgres` puis `CREATE DATABASE student_finance_tracker;`

### Erreur : "connection refused"

**Solution :** Le service PostgreSQL n'est pas démarré.
- Vérifiez le service : `Get-Service -Name postgresql*`
- Démarrez-le si nécessaire : `Start-Service postgresql-x64-XX`

---

## 🎯 Résumé Rapide

1. **Installez PostgreSQL** : https://www.postgresql.org/download/windows/
2. **Créez la base de données** : `CREATE DATABASE student_finance_tracker;`
3. **Configurez `.env`** : Ajoutez les identifiants PostgreSQL
4. **Utilisez le script** : `npm run setup-production` (optionnel)
5. **Démarrez** : `npm start` (au lieu de `npm run demo:secure`)

---

**C'est tout ! Une fois ces étapes terminées, vous serez en mode production avec PostgreSQL !** 🚀

