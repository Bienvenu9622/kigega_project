# 🔐 Guide Utilisateur : Mot de Passe Oublié

## 📋 Comment Récupérer votre Mot de Passe

Si vous avez oublié votre mot de passe, suivez ces étapes simples pour le réinitialiser.

---

## 🚀 Étapes de Récupération

### Étape 1 : Accéder à la Page "Mot de passe oublié"

1. **Ouvrez l'application** sur http://localhost:3001
2. **Allez sur la page de connexion**
3. **Cliquez sur le lien "Mot de passe oublié ?"** (en bas du formulaire)

   Ou accédez directement à : `http://localhost:3001/forgot-password`

### Étape 2 : Entrer votre Email

1. **Saisissez votre adresse email** dans le champ prévu
   - L'email que vous avez utilisé lors de l'inscription
   - Format : `votre-email@exemple.com`

2. **Cliquez sur "Envoyer le lien de réinitialisation"**

### Étape 3 : Recevoir le Lien de Réinitialisation

**En mode développement (actuel) :**
- Le système génère un token de réinitialisation
- Vérifiez les logs du serveur backend pour obtenir le token
- Ou utilisez le lien directement si vous l'avez reçu

**En production (futur) :**
- Vous recevrez un email avec un lien de réinitialisation
- Vérifiez votre boîte de réception (et les spams)
- Le lien est valide pendant **10 minutes**

### Étape 4 : Réinitialiser votre Mot de Passe

1. **Cliquez sur le lien de réinitialisation** dans l'email
   - Format du lien : `http://localhost:3001/reset-password?token=XXXXX`
   - Ou accédez directement à `/reset-password` avec le token

2. **Entrez votre nouveau mot de passe**
   - Minimum 6 caractères
   - Choisissez un mot de passe fort et sécurisé

3. **Confirmez votre nouveau mot de passe**
   - Entrez le même mot de passe dans le champ de confirmation
   - Les deux mots de passe doivent correspondre

4. **Cliquez sur "Réinitialiser le mot de passe"**

### Étape 5 : Connexion avec le Nouveau Mot de Passe

1. **Vous serez automatiquement redirigé** vers la page de connexion
2. **Connectez-vous** avec votre email et votre nouveau mot de passe
3. **C'est fait !** Vous pouvez maintenant utiliser l'application

---

## 📱 Interface Visuelle

### Page "Mot de passe oublié"

```
┌─────────────────────────────────────┐
│         💼 Logo                     │
│                                     │
│    Mot de passe oublié             │
│                                     │
│  Entrez votre email pour recevoir  │
│  un lien de réinitialisation       │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Email                       │   │
│  │ votre@email.com            │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Envoyer le lien]                  │
│                                     │
│  ─────────── ou ───────────         │
│                                     │
│  [Retour à la connexion]            │
└─────────────────────────────────────┘
```

### Page "Réinitialiser le mot de passe"

```
┌─────────────────────────────────────┐
│         💼 Logo                     │
│                                     │
│    Réinitialiser le mot de passe   │
│                                     │
│  Entrez votre nouveau mot de passe │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Nouveau mot de passe    👁️  │   │
│  │ ••••••••••••              │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Confirmer le mot de passe   │   │
│  │ ••••••••••••                │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Réinitialiser le mot de passe]    │
│                                     │
│  ─────────── ou ───────────         │
│                                     │
│  [Retour à la connexion]            │
└─────────────────────────────────────┘
```

---

## ⚠️ Points Importants

### Sécurité

- ✅ Le lien de réinitialisation expire après **10 minutes**
- ✅ Le lien ne peut être utilisé **qu'une seule fois**
- ✅ Le système ne révèle pas si votre email existe ou non (sécurité)
- ✅ Votre nouveau mot de passe est crypté de manière sécurisée

### Règles du Mot de Passe

- ✅ **Minimum 6 caractères**
- ✅ Utilisez un mot de passe fort (lettres, chiffres, caractères spéciaux)
- ✅ Les deux champs (mot de passe et confirmation) doivent correspondre

### Si vous ne recevez pas l'email

1. **Vérifiez votre boîte de réception**
2. **Vérifiez vos spams/courriers indésirables**
3. **Vérifiez que l'email est correct**
4. **Attendez quelques minutes** (l'envoi peut prendre du temps)
5. **Réessayez** en demandant un nouveau lien

### Si le lien a expiré

- Le lien expire après **10 minutes**
- **Demandez un nouveau lien** en retournant sur la page "Mot de passe oublié"
- Entrez à nouveau votre email et cliquez sur "Envoyer le lien"

---

## 🔄 Flux Complet

```
1. Utilisateur oublie son mot de passe
         ↓
2. Clique sur "Mot de passe oublié ?"
         ↓
3. Saisit son email
         ↓
4. Reçoit un lien de réinitialisation (par email)
         ↓
5. Clique sur le lien
         ↓
6. Saisit son nouveau mot de passe
         ↓
7. Confirme le nouveau mot de passe
         ↓
8. Mot de passe réinitialisé avec succès
         ↓
9. Redirection vers la page de connexion
         ↓
10. Se connecte avec le nouveau mot de passe
```

---

## ❓ Questions Fréquentes

### Puis-je utiliser le même mot de passe qu'avant ?

**Oui**, techniquement vous pouvez, mais il est recommandé d'utiliser un nouveau mot de passe pour plus de sécurité.

### Combien de temps le lien est-il valide ?

Le lien de réinitialisation est valide pendant **10 minutes** après sa génération.

### Que faire si je n'ai pas reçu l'email ?

1. Vérifiez vos spams
2. Vérifiez que l'email est correct
3. Attendez quelques minutes
4. Réessayez en demandant un nouveau lien

### Puis-je demander plusieurs liens de réinitialisation ?

**Oui**, mais chaque lien expire après 10 minutes et ne peut être utilisé qu'une fois.

### Le système révèle-t-il si mon email existe ?

**Non**, pour des raisons de sécurité, le système affiche toujours le même message, que l'email existe ou non.

### Puis-je réinitialiser mon mot de passe si je me suis inscrit avec Google ?

**Oui**, si vous avez créé un compte avec email/mot de passe en plus de Google, vous pouvez utiliser cette fonctionnalité.

---

## 🆘 Besoin d'Aide ?

Si vous rencontrez des problèmes :

1. **Vérifiez que vous utilisez le bon email**
2. **Vérifiez que le lien n'a pas expiré** (10 minutes)
3. **Vérifiez que le mot de passe respecte les critères** (min 6 caractères)
4. **Contactez le support** si le problème persiste

---

## ✅ Checklist de Récupération

- [ ] J'ai cliqué sur "Mot de passe oublié ?"
- [ ] J'ai saisi mon email correctement
- [ ] J'ai reçu le lien de réinitialisation (ou vérifié les logs en développement)
- [ ] J'ai cliqué sur le lien (valide, non expiré)
- [ ] J'ai saisi un nouveau mot de passe (min 6 caractères)
- [ ] J'ai confirmé le nouveau mot de passe (correspondance)
- [ ] J'ai cliqué sur "Réinitialiser le mot de passe"
- [ ] J'ai été redirigé vers la page de connexion
- [ ] Je me suis connecté avec le nouveau mot de passe

---

**C'est simple et sécurisé !** 🎉

Si vous suivez ces étapes, vous pourrez récupérer votre mot de passe en quelques minutes.

