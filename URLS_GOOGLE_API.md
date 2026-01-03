# 🌐 URLs à Configurer dans Google Cloud Console

## 📋 URLs Requises pour Google OAuth

Voici les URLs exactes que vous devez configurer dans Google Cloud Console pour que l'authentification Google fonctionne.

---

## 🔧 Configuration dans Google Cloud Console

### Étape 1: Accéder aux Identifiants

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Sélectionnez votre projet
3. Allez dans **APIs & Services** → **Identifiants**
4. Cliquez sur votre **ID client OAuth 2.0**

### Étape 2: Configurer les URLs

---

## ✅ Origines JavaScript autorisées

**URL à ajouter:**
```
http://localhost:3001
```

**Instructions:**
1. Dans la section **"Origines JavaScript autorisées"**
2. Cliquez sur **"AJOUTER UN URI"**
3. Entrez: `http://localhost:3001`
4. Cliquez sur **"ENREGISTRER"**

**⚠️ Important:**
- ✅ Utilisez `http://` (pas `https://`) pour localhost
- ✅ Incluez le port `:3001`
- ❌ Pas de slash (`/`) à la fin
- ❌ Pas de chemin après le port

**Exemples:**
- ✅ Correct: `http://localhost:3001`
- ❌ Incorrect: `http://localhost:3001/`
- ❌ Incorrect: `http://localhost:3001/login`
- ❌ Incorrect: `https://localhost:3001`

---

## ✅ URI de redirection autorisés

**URL à ajouter:**
```
http://localhost:3000/api/auth/google/callback
```

**Instructions:**
1. Dans la section **"URI de redirection autorisés"**
2. Cliquez sur **"AJOUTER UN URI"**
3. Entrez: `http://localhost:3000/api/auth/google/callback`
4. Cliquez sur **"ENREGISTRER"**

**⚠️ Important:**
- ✅ Utilisez `http://` (pas `https://`) pour localhost
- ✅ Port `:3000` (backend)
- ✅ Chemin complet: `/api/auth/google/callback`
- ❌ Pas de slash (`/`) à la fin

**Exemples:**
- ✅ Correct: `http://localhost:3000/api/auth/google/callback`
- ❌ Incorrect: `http://localhost:3000/api/auth/google/callback/`
- ❌ Incorrect: `http://localhost:3000/api/auth/google`
- ❌ Incorrect: `https://localhost:3000/api/auth/google/callback`

---

## 📝 Résumé des URLs

### Pour le Développement Local

| Type | URL |
|------|-----|
| **Origines JavaScript autorisées** | `http://localhost:3001` |
| **URI de redirection autorisés** | `http://localhost:3000/api/auth/google/callback` |

---

## 🔍 Vérification dans votre Fichier .env

Assurez-vous que votre fichier `backend/.env` contient:

```env
GOOGLE_CLIENT_ID=votre-id-client-ici
GOOGLE_CLIENT_SECRET=votre-secret-client-ici
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
FRONTEND_URL=http://localhost:3001
```

**Note:** `GOOGLE_CALLBACK_URL` doit correspondre exactement à l'URI de redirection dans Google Cloud Console.

---

## 🌐 Pour la Production (Plus Tard)

Quand vous déployez votre application en production, vous devrez ajouter:

### Origines JavaScript autorisées:
```
https://votre-domaine.com
```

### URI de redirection autorisés:
```
https://votre-domaine.com/api/auth/google/callback
```

**Remplacez `votre-domaine.com` par votre vrai domaine.**

---

## ✅ Checklist de Configuration

- [ ] **Origines JavaScript autorisées** configurée avec `http://localhost:3001`
- [ ] **URI de redirection autorisés** configurée avec `http://localhost:3000/api/auth/google/callback`
- [ ] Fichier `.env` contient `GOOGLE_CLIENT_ID`
- [ ] Fichier `.env` contient `GOOGLE_CLIENT_SECRET`
- [ ] Fichier `.env` contient `GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback`
- [ ] Fichier `.env` contient `FRONTEND_URL=http://localhost:3001`
- [ ] Serveur backend redémarré après modification du `.env`

---

## 🚨 Erreurs Courantes

### Erreur: "redirect_uri_mismatch"

**Cause:** L'URI de redirection dans Google Cloud Console ne correspond pas à `GOOGLE_CALLBACK_URL` dans `.env`

**Solution:**
1. Vérifiez que les deux URLs sont identiques
2. Vérifiez qu'il n'y a pas d'espaces ou de caractères supplémentaires
3. Vérifiez que vous utilisez `http://` (pas `https://`) pour localhost

### Erreur: "Origin mismatch"

**Cause:** L'origine JavaScript dans Google Cloud Console ne correspond pas à l'URL du frontend

**Solution:**
1. Vérifiez que `http://localhost:3001` est dans "Origines JavaScript autorisées"
2. Vérifiez que le frontend tourne bien sur le port 3001

---

## 📸 Exemple Visuel

Dans Google Cloud Console, vous devriez voir:

**Origines JavaScript autorisées:**
```
http://localhost:3001
```

**URI de redirection autorisés:**
```
http://localhost:3000/api/auth/google/callback
```

---

## 🎯 Résumé Rapide

**Copiez-collez ces URLs dans Google Cloud Console:**

1. **Origines JavaScript autorisées:**
   ```
   http://localhost:3001
   ```

2. **URI de redirection autorisés:**
   ```
   http://localhost:3000/api/auth/google/callback
   ```

**C'est tout!** 🎉

---

## 💡 Astuce

Si vous avez plusieurs environnements (développement, staging, production), vous pouvez ajouter plusieurs URLs dans chaque section. Google acceptera toutes les URLs listées.

---

**Une fois ces URLs configurées, votre authentification Google devrait fonctionner!** ✅

