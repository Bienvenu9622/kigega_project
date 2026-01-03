# 🚀 Guide de Démarrage Rapide

## ⚡ Démarrage en 30 Secondes (Mode Démo)

### Option la Plus Rapide - Aucune Configuration

```bash
# Terminal 1: Backend
cd backend
npm run demo:secure
# ou
node src/demo-server-secure.js

# Terminal 2: Frontend
cd frontend
npm start
```

✅ **C'est tout !** L'application démarre en mode démo (données en mémoire)

---

## 🎯 Démarrage Intelligent (Recommandé)

### Détection Automatique du Meilleur Mode

```bash
cd backend
npm run smart
```

**Ce que fait le script:**
- ✅ Vérifie si PostgreSQL est configuré
- ✅ Si oui → Mode Production (PostgreSQL)
- ✅ Si non → Mode Démo (Mémoire)
- ✅ Aucune configuration manuelle nécessaire

---

## 🏢 Pour la Production (PostgreSQL)

### Installation Rapide PostgreSQL

#### Windows
1. Télécharger: https://www.postgresql.org/download/windows/
2. Installer (garder les options par défaut)
3. Noter le mot de passe `postgres`

#### Linux
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### macOS
```bash
brew install postgresql
brew services start postgresql
```

### Configuration (5 minutes)

```bash
# 1. Créer la base de données
psql -U postgres
CREATE DATABASE student_finance_tracker;
\q

# 2. Configurer .env
cd backend
cp env.example .env
# Éditer .env avec vos credentials

# 3. Démarrer
npm start
```

---

## 📊 Comparaison Rapide

| Mode | Commande | Temps Setup | Persistance |
|------|----------|-------------|-------------|
| **Démo** | `npm run demo:secure` | 0 min | ❌ Non |
| **Intelligent** | `npm run smart` | 0 min | ✅ Auto |
| **Production** | `npm start` | 5 min | ✅ Oui |

---

## 🎯 Recommandation

### Pour Tester Maintenant
```bash
npm run smart
```
✅ Détecte automatiquement le meilleur mode

### Pour Production
1. Installer PostgreSQL
2. Configurer `.env`
3. `npm start`

---

## 💡 Astuce

Le script `start-smart.js` détecte automatiquement:
- ✅ Si PostgreSQL est configuré → Mode Production
- ✅ Sinon → Mode Démo

**Aucune configuration manuelle nécessaire !**

