# Guide de débogage : Problème de suppression des dépenses

## 🔍 Comment identifier le problème

Si vous voyez l'erreur "Erreur lors de la suppression. Vérifiez la console pour plus de détails", suivez ces étapes :

### 1. Ouvrir la console du navigateur

1. Appuyez sur **F12** (ou clic droit > Inspecter)
2. Allez dans l'onglet **Console**
3. Essayez de supprimer une dépense
4. Regardez les logs qui commencent par `[DELETE]`

### 2. Vérifier les logs du serveur backend

Dans le terminal où le serveur backend tourne, vous devriez voir des logs détaillés comme :

```
[DELETE] ========================================
[DELETE] Tentative de suppression de la dépense 1
[DELETE] User ID du token: 1
[DELETE] Type de userId: string
[DELETE] Nombre total de dépenses: 3
[DELETE] Dépenses disponibles: [...]
[DELETE] Comparaison: expense.id=1 (string) === 1 (string) ? true
[DELETE] Comparaison: expense.userId=1 (string) === 1 (string) ? true
[DELETE] Index trouvé: 0
[DELETE] ✅ Dépense supprimée avec succès
```

### 3. Problèmes courants et solutions

#### Problème 1 : "Token CSRF manquant"
**Symptôme :** Erreur 403 avec message "Token CSRF manquant"

**Solution :**
- Rechargez la page des dépenses
- Le token CSRF sera automatiquement récupéré
- Réessayez la suppression

#### Problème 2 : "Dépense non trouvée"
**Symptôme :** Erreur 404 avec message "Dépense non trouvée"

**Causes possibles :**
- L'ID de la dépense n'existe pas
- Le userId ne correspond pas

**Solution :**
- Vérifiez dans les logs que le userId du token correspond au userId de la dépense
- Rechargez la page et réessayez

#### Problème 3 : "Accès refusé"
**Symptôme :** Erreur 403 avec message "Cette dépense ne vous appartient pas"

**Cause :** Le userId de la dépense ne correspond pas au userId du token

**Solution :**
- Vérifiez que vous êtes connecté avec le bon compte
- Les dépenses créées avant la correction peuvent avoir un userId différent
- Supprimez et recréez les dépenses si nécessaire

#### Problème 4 : Erreur réseau
**Symptôme :** "Impossible de se connecter au serveur"

**Solution :**
- Vérifiez que le backend est démarré
- Vérifiez l'URL dans `frontend/src/services/api.ts`
- Vérifiez les logs du serveur

---

## 🛠️ Corrections appliquées

### Normalisation des userId

Tous les userId sont maintenant normalisés en **String** pour éviter les problèmes de comparaison :

```javascript
// Avant (problématique)
expense.userId === req.user.id  // Peut échouer si types différents

// Après (corrigé)
String(expense.userId) === String(req.user.id)  // Toujours fonctionne
```

### Logs détaillés

Des logs détaillés ont été ajoutés pour identifier rapidement les problèmes :

**Côté Frontend :**
- Logs dans la console du navigateur avec préfixe `[DELETE]`
- Affichage de l'ID de la dépense, du token, des erreurs complètes

**Côté Backend :**
- Logs dans le terminal du serveur
- Affichage des comparaisons, des types, des userId

---

## 📋 Checklist de vérification

Avant de signaler un problème, vérifiez :

- [ ] Le backend est démarré et accessible
- [ ] Vous êtes connecté (token présent dans localStorage)
- [ ] La console du navigateur est ouverte (F12)
- [ ] Les logs du serveur backend sont visibles
- [ ] Vous avez essayé de recharger la page
- [ ] Vous avez vérifié les logs `[DELETE]` dans la console

---

## 🔧 Commandes utiles

### Vérifier le token dans la console

```javascript
// Dans la console du navigateur (F12)
localStorage.getItem('auth_token')  // Doit retourner un token
```

### Vérifier les dépenses

```javascript
// Dans la console du navigateur
// Les dépenses sont dans le contexte React, difficile d'y accéder directement
// Mais vous pouvez vérifier dans l'onglet Network (F12 > Network)
```

### Vérifier les requêtes réseau

1. Ouvrez l'onglet **Network** (F12)
2. Filtrez par "expenses"
3. Cliquez sur la requête DELETE
4. Vérifiez :
   - **Status** : Doit être 200 (succès) ou afficher l'erreur
   - **Headers** : Doit contenir `Authorization: Bearer ...` et `X-CSRF-Token: ...`
   - **Response** : Contient le message de succès ou d'erreur

---

## 📞 Informations à fournir en cas de problème

Si le problème persiste, fournissez :

1. **Logs de la console du navigateur** (copier/coller)
2. **Logs du serveur backend** (copier/coller)
3. **Screenshot de l'onglet Network** (requête DELETE)
4. **Version du navigateur**
5. **Système d'exploitation**

---

**Note :** Les corrections appliquées devraient résoudre la plupart des problèmes. Si le problème persiste après avoir suivi ce guide, il peut y avoir un problème spécifique à votre environnement.

