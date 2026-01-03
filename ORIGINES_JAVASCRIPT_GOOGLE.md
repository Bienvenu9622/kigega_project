# 🌐 Configuration "Origines JavaScript autorisées" pour Google OAuth

## 📋 Qu'est-ce que c'est?

"Origines JavaScript autorisées" (Authorized JavaScript origins) est une configuration de sécurité dans Google Cloud Console qui spécifie **d'où votre application frontend peut faire des requêtes** vers l'API Google OAuth.

---

## ✅ Que Mettre dans "Origines JavaScript autorisées"

### Pour le Développement Local

Ajoutez l'URL de votre frontend en développement:

```
http://localhost:3001
```

**Important:**
- ✅ Utilisez `http://` (pas `https://`) pour le développement local
- ✅ Incluez le port (`:3001`)
- ✅ Pas de slash (`/`) à la fin
- ✅ Pas de chemin après le port

### Pour la Production (plus tard)

Quand vous déployez en production, ajoutez:

```
https://votre-domaine.com
```

**Important:**
- ✅ Utilisez `https://` (obligatoire en production)
- ✅ Pas de slash (`/`) à la fin
- ✅ Pas de port (port 443 par défaut pour HTTPS)

---

## 📝 Instructions Étape par Étape

### Dans Google Cloud Console

1. **Allez dans:** `APIs & Services` → `Identifiants`

2. **Cliquez sur votre ID client OAuth 2.0** (celui que vous avez créé)

3. **Dans la section "Origines JavaScript autorisées":**
   - Cliquez sur "AJOUTER UN URI"
   - Entrez: `http://localhost:3001`
   - Cliquez sur "ENREGISTRER"

4. **Si vous avez plusieurs environnements**, vous pouvez ajouter plusieurs origines:
   - `http://localhost:3001` (développement)
   - `https://votre-domaine.com` (production - plus tard)

---

## ✅ Exemples Corrects

### Développement
```
http://localhost:3001
http://127.0.0.1:3001
```

### Production
```
https://student-finance-tracker.com
https://app.student-finance-tracker.com
```

---

## ❌ Exemples Incorrects

```
http://localhost:3001/          ❌ (slash final)
http://localhost:3001/home      ❌ (chemin après le port)
https://localhost:3001         ❌ (https en localhost - pas nécessaire)
localhost:3001                  ❌ (manque http://)
http://localhost                ❌ (manque le port)
```

---

## 🔍 Pourquoi C'est Important?

Cette configuration permet à Google de:
- ✅ Vérifier que les requêtes OAuth viennent bien de votre application
- ✅ Protéger contre les attaques de type CSRF (Cross-Site Request Forgery)
- ✅ S'assurer que seules les origines autorisées peuvent utiliser votre ID client

---

## 📊 Configuration Complète Recommandée

### Pour le Développement

**Origines JavaScript autorisées:**
```
http://localhost:3001
```

**URI de redirection autorisés:**
```
http://localhost:3000/api/auth/google/callback
```

### Pour la Production (plus tard)

**Origines JavaScript autorisées:**
```
https://votre-domaine.com
```

**URI de redirection autorisés:**
```
https://votre-domaine.com/api/auth/google/callback
```

---

## ⚠️ Notes Importantes

1. **Pas de slash final:** 
   - ✅ `http://localhost:3001`
   - ❌ `http://localhost:3001/`

2. **Protocole correct:**
   - Développement: `http://`
   - Production: `https://` (obligatoire)

3. **Port nécessaire en développement:**
   - ✅ `http://localhost:3001` (avec le port)
   - ❌ `http://localhost` (sans le port)

4. **Pas de chemin:**
   - ✅ `http://localhost:3001`
   - ❌ `http://localhost:3001/login`

---

## 🎯 Résumé Rapide

**Pour votre cas (développement local):**

Dans "Origines JavaScript autorisées", ajoutez simplement:
```
http://localhost:3001
```

C'est tout! Pas besoin de plus pour le développement.

---

## ✅ Checklist

- [ ] Allé dans `APIs & Services` → `Identifiants`
- [ ] Cliqué sur votre ID client OAuth
- [ ] Ajouté `http://localhost:3001` dans "Origines JavaScript autorisées"
- [ ] Vérifié qu'il n'y a pas de slash final
- [ ] Sauvegardé les modifications
- [ ] Testé l'authentification Google

---

## 🚀 Après Configuration

Une fois configuré, vous pouvez tester:
1. Ouvrez http://localhost:3001
2. Cliquez sur "Continuer avec Google"
3. L'authentification devrait fonctionner!

---

## 💡 Astuce

Si vous avez plusieurs environnements (développement, staging, production), vous pouvez ajouter plusieurs origines dans la même configuration. Google les accepte toutes.

