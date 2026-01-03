# Student Finance Tracker - Frontend

Application web React/TypeScript pour la gestion des finances étudiantes.

## 🚀 Démarrage rapide

### Prérequis
- Node.js (version 18+)
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start
```

L'application sera accessible sur http://localhost:3000

## 📁 Structure du projet

```
src/
├── components/        # Composants réutilisables
│   ├── Layout.tsx
│   ├── ExpenseCard.tsx
│   ├── BudgetProgressCard.tsx
│   └── QuickStatsCard.tsx
├── contexts/         # Context API pour la gestion d'état
│   ├── AuthContext.tsx
│   └── ExpenseContext.tsx
├── screens/          # Écrans de l'application
│   ├── SplashScreen.tsx
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── HomeScreen.tsx
│   ├── ExpensesScreen.tsx
│   ├── AddEditExpenseScreen.tsx
│   ├── StatisticsScreen.tsx
│   └── SettingsScreen.tsx
├── services/         # Services API
│   ├── api.ts
│   ├── authService.ts
│   └── expenseService.ts
├── types/            # Types TypeScript
│   └── index.ts
├── App.tsx           # Composant principal
└── index.tsx         # Point d'entrée
```

## 🛠️ Technologies utilisées

- **React 19** - Framework UI
- **TypeScript** - Typage statique
- **React Router v7** - Routing
- **Context API** - Gestion d'état
- **Axios** - Client HTTP
- **Recharts** - Graphiques
- **date-fns** - Manipulation des dates

## 📝 Scripts disponibles

- `npm start` - Démarrer le serveur de développement
- `npm build` - Construire l'application pour la production
- `npm test` - Lancer les tests
- `npm eject` - Éjecter la configuration (irréversible)

## ⚙️ Configuration

Créez un fichier `.env` à la racine du dossier `frontend` :

```env
REACT_APP_API_URL=http://localhost:3000/api
```

## 🎨 Fonctionnalités

- ✅ Authentification (inscription, connexion)
- ✅ Gestion des dépenses (CRUD)
- ✅ Gestion des budgets
- ✅ Statistiques et graphiques
- ✅ Tableau de bord interactif
- ✅ Gestion de profil

## 🔐 Authentification

L'application utilise JWT pour l'authentification. Le token est stocké dans le localStorage et ajouté automatiquement aux requêtes API.

## 📊 Graphiques

Les graphiques sont générés avec Recharts :
- Graphique en secteurs pour la répartition par catégorie
- Graphique en barres pour les dépenses sur 7 jours

## 🚀 Déploiement

### Build de production

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `build/`.

### Déploiement sur Netlify/Vercel

1. Connectez votre repository GitHub
2. Configurez la commande de build : `npm run build`
3. Configurez le dossier de publication : `build`
4. Ajoutez les variables d'environnement nécessaires

## 📱 Responsive Design

L'application est entièrement responsive et s'adapte aux différentes tailles d'écran (mobile, tablette, desktop).

## 🔄 Gestion d'état

L'application utilise Context API pour la gestion d'état globale :
- **AuthContext** : Gestion de l'authentification
- **ExpenseContext** : Gestion des dépenses et budgets

## 📚 Documentation

Pour plus d'informations, consultez :
- [Documentation React](https://react.dev)
- [React Router](https://reactrouter.com)
- [Recharts](https://recharts.org)
