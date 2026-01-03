# 📝 Nom de l'Application dans Google Cloud Console

## 🎯 Nom à Utiliser dans l'Écran de Consentement OAuth

Quand vous configurez Google OAuth dans Google Cloud Console, vous devez donner un nom à votre application. Voici ce que vous devez savoir.

---

## ✅ Nom Recommandé

**Nom de l'application:**
```
Student Finance Tracker
```

**Ou si vous préférez:**
```
Gestionnaire de Finances Étudiantes
```

**Ou encore:**
```
Finance Tracker
```

---

## 📋 Où Configurer le Nom

### Étape 1: Accéder à l'Écran de Consentement

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Sélectionnez votre projet
3. Allez dans **APIs & Services** → **Écran de consentement OAuth**

### Étape 2: Configurer le Nom

1. **Type d'utilisateur:** Sélectionnez **Externe** (pour le développement)
2. **Nom de l'application:** Entrez `Student Finance Tracker`
3. **E-mail de support utilisateur:** Votre adresse email
4. **Logo de l'application:** (Optionnel) Vous pouvez ajouter un logo plus tard
5. Cliquez sur **ENREGISTRER ET CONTINUER**

---

## 📝 Informations Complètes de l'Écran de Consentement

### Informations sur l'application

| Champ | Valeur Recommandée |
|-------|-------------------|
| **Nom de l'application** | `Student Finance Tracker` |
| **E-mail de support utilisateur** | Votre adresse email (ex: votre-email@gmail.com) |
| **Logo de l'application** | (Optionnel) Vous pouvez l'ajouter plus tard |
| **Domaine d'accueil de l'application** | `localhost` (pour le développement) |
| **Politique de confidentialité** | (Optionnel pour le développement) |
| **Conditions d'utilisation** | (Optionnel pour le développement) |

### Portées OAuth

Les portées suivantes seront automatiquement ajoutées:
- `profile` - Accès aux informations de profil de base
- `email` - Accès à l'adresse email

---

## 🎨 Exemples de Noms

Vous pouvez utiliser n'importe lequel de ces noms:

### En Français:
- `Gestionnaire de Finances Étudiantes`
- `Suivi des Dépenses Étudiantes`
- `Finance Étudiant`
- `Budget Étudiant`

### En Anglais:
- `Student Finance Tracker`
- `Student Expense Manager`
- `Finance Tracker`
- `Budget Tracker`

### Recommandation:
**Utilisez:** `Student Finance Tracker`

C'est simple, clair et professionnel.

---

## ⚠️ Important

### Pour le Développement (Mode Test)

1. **Type d'utilisateur:** Sélectionnez **Externe**
2. **Mode de publication:** Laissez en **Mode test**
3. **Utilisateurs de test:** Ajoutez votre email Google dans la liste

### Pour la Production (Plus Tard)

Quand vous serez prêt à publier:
1. Changez le **Mode de publication** en **En production**
2. Ajoutez tous les domaines nécessaires
3. Complétez toutes les informations (politique de confidentialité, etc.)

---

## 📋 Checklist de Configuration

- [ ] **Nom de l'application** configuré: `Student Finance Tracker`
- [ ] **E-mail de support** ajouté (votre email)
- [ ] **Type d'utilisateur** sélectionné: Externe
- [ ] **Mode de publication:** Mode test
- [ ] **Utilisateurs de test** ajoutés (votre email Google)
- [ ] **Portées OAuth** configurées (profile, email)

---

## 🔍 Où Voir le Nom

Le nom que vous configurez apparaîtra:
1. **Dans l'écran de consentement Google** quand les utilisateurs se connectent
2. **Dans les paramètres Google** des utilisateurs (Applications connectées)
3. **Dans les emails de notification** Google (si activés)

---

## 💡 Exemple Visuel

Quand un utilisateur clique sur "Continuer avec Google", il verra:

```
┌─────────────────────────────────────┐
│  Student Finance Tracker            │
│  souhaite accéder à votre compte    │
│  Google                             │
│                                     │
│  ✓ Voir votre adresse e-mail        │
│  ✓ Voir vos informations de profil  │
│                                     │
│  [Autoriser]  [Annuler]             │
└─────────────────────────────────────┘
```

Le nom "Student Finance Tracker" apparaîtra en haut.

---

## 🎯 Résumé Rapide

**Nom à utiliser:**
```
Student Finance Tracker
```

**Où le configurer:**
1. Google Cloud Console
2. APIs & Services → Écran de consentement OAuth
3. Section "Informations sur l'application"
4. Champ "Nom de l'application"

**C'est tout!** 🎉

---

## ❓ Questions Fréquentes

### Puis-je changer le nom plus tard?

**Oui!** Vous pouvez modifier le nom de l'application à tout moment dans Google Cloud Console.

### Le nom doit-il être unique?

**Non.** Le nom n'a pas besoin d'être unique. Plusieurs applications peuvent avoir le même nom.

### Dois-je utiliser le même nom que mon projet?

**Non.** Le nom de l'application peut être différent du nom de votre projet Google Cloud.

### Puis-je utiliser des caractères spéciaux?

**Oui**, mais il est recommandé d'utiliser des lettres, des chiffres et des espaces pour éviter les problèmes d'affichage.

---

**Une fois le nom configuré, votre écran de consentement OAuth sera prêt!** ✅

