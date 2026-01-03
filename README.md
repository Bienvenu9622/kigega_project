# Student Finance Tracker

Application web pour la gestion des finances étudiantes avec notifications WhatsApp.

## Structure du Projet

```
Finance project/
├── frontend/          # Application React/TypeScript
├── backend/           # API Node.js/Express
├── database/          # Scripts de base de données
└── docs/             # Documentation
```

## Prérequis

### Frontend (React)
- Node.js (version 18+)
- npm ou yarn

### Backend (Node.js)
- Node.js (version 18+)
- PostgreSQL
- npm ou yarn

## Installation

### 1. Frontend React
```bash
cd frontend
npm install
npm start
```

L'application sera accessible sur http://localhost:3000

### 2. Backend Node.js
```bash
cd backend
npm install
npm run dev
```

Le serveur API sera accessible sur http://localhost:3000/api

## Fonctionnalités

- ✅ Authentification utilisateur (inscription, connexion)
- ✅ Enregistrement des dépenses avec catégorisation
- ✅ Gestion des budgets (mensuels, annuels)
- ✅ Tableau de bord avec statistiques en temps réel
- ✅ Graphiques et visualisations (Recharts)
- ✅ Notifications WhatsApp
- ✅ Historique des transactions
- ✅ Gestion de profil utilisateur

## Technologies

- **Frontend**: React 19, TypeScript, React Router, Context API
- **Backend**: Node.js/Express
- **Base de données**: PostgreSQL
- **Graphiques**: Recharts
- **HTTP Client**: Axios
- **Notifications**: WhatsApp Business API
- **Authentification**: JWT

## Structure du Frontend

```
frontend/
├── src/
│   ├── components/     # Composants réutilisables
│   ├── contexts/       # Context API pour la gestion d'état
│   ├── screens/        # Écrans de l'application
│   ├── services/       # Services API
│   ├── types/          # Types TypeScript
│   └── App.tsx         # Composant principal
```

## Scripts disponibles

### Frontend
- `npm start` - Démarrer le serveur de développement
- `npm build` - Construire l'application pour la production
- `npm test` - Lancer les tests

### Backend
- `npm run dev` - Démarrer le serveur en mode développement
- `npm start` - Démarrer le serveur en mode production

## Configuration

Créez un fichier `.env` dans le dossier `frontend` avec :
```
REACT_APP_API_URL=http://localhost:3000/api
```

## Développement

1. Cloner le projet
2. Installer les dépendances du frontend et du backend
3. Configurer la base de données PostgreSQL
4. Configurer les variables d'environnement
5. Démarrer le backend : `cd backend && npm run dev`
6. Démarrer le frontend : `cd frontend && npm start`

## Licence

MIT
