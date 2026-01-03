# 📱 Guide - Saisie du Numéro WhatsApp et Email

## 📋 Vue d'ensemble

Les utilisateurs peuvent configurer leur numéro WhatsApp et leur email dans l'application pour recevoir des notifications automatiques :
- **WhatsApp** : Notifications quotidiennes (résumé des dépenses du jour)
- **Email** : Notifications hebdomadaires (résumé des dépenses de la semaine)

## 🎯 Comment configurer

### 1. Accéder aux paramètres

1. Connectez-vous à l'application
2. Cliquez sur l'icône **Paramètres** (⚙️) dans la barre de navigation en bas
3. Vous verrez la section "Informations personnelles"

### 2. Modifier les informations

1. Cliquez sur le bouton **"Modifier"**
2. Remplissez les champs :
   - **Email** : Votre adresse email (pour les notifications hebdomadaires)
   - **Téléphone** : Votre numéro de téléphone (optionnel)
   - **Numéro WhatsApp** : Votre numéro WhatsApp (pour les notifications quotidiennes)

3. Cliquez sur **"Enregistrer"**

## 📝 Format des numéros

### Format du numéro WhatsApp

Le numéro doit être au **format international** :
- ✅ **Correct** : `+33123456789`
- ✅ **Correct** : `+33612345678`
- ❌ **Incorrect** : `0612345678` (manque le préfixe +33)
- ❌ **Incorrect** : `06 12 34 56 78` (espaces non autorisés)

**Exemples par pays :**
- **France** : `+33123456789` ou `+33612345678`
- **Belgique** : `+3212345678`
- **Suisse** : `+4112345678`
- **Canada** : `+11234567890`
- **États-Unis** : `+11234567890`

### Format de l'email

L'email doit être valide :
- ✅ **Correct** : `utilisateur@example.com`
- ✅ **Correct** : `nom.prenom@universite.fr`
- ❌ **Incorrect** : `email-sans-arobase`
- ❌ **Incorrect** : `@example.com` (manque le nom d'utilisateur)

## 🔔 Notifications

### Notifications WhatsApp (Quotidiennes)

- **Fréquence** : Tous les jours à 20h00
- **Contenu** :
  - Total des dépenses du jour
  - Détails des dépenses (jusqu'à 5)
  - Message d'encouragement

**Pour recevoir ces notifications :**
1. Configurez votre numéro WhatsApp dans les paramètres
2. Assurez-vous que le numéro est au format international
3. Le numéro doit être associé à un compte WhatsApp actif

### Notifications Email (Hebdomadaires)

- **Fréquence** : Tous les dimanches à 20h00
- **Contenu** :
  - Total des dépenses de la semaine
  - Période couverte (dimanche au samedi)
  - Design HTML professionnel
  - Lien vers l'application

**Pour recevoir ces notifications :**
1. Configurez votre email dans les paramètres
2. Assurez-vous que l'email est valide
3. Vérifiez votre dossier spam si vous ne recevez pas les emails

## ⚙️ Configuration côté serveur

### WhatsApp

Pour que les notifications WhatsApp fonctionnent, l'administrateur doit configurer :

```env
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_ACCESS_TOKEN=votre_token_d_acces
WHATSAPP_PHONE_NUMBER_ID=votre_phone_number_id
```

### Email

Pour que les notifications email fonctionnent, l'administrateur doit configurer :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASSWORD=votre_mot_de_passe_application
FROM_EMAIL=votre_email@gmail.com
FROM_NAME=Student Finance Tracker
```

## 🔍 Dépannage

### Le numéro WhatsApp n'est pas accepté

**Problème** : "Format de numéro WhatsApp invalide"

**Solutions :**
1. Vérifiez que le numéro commence par `+`
2. Vérifiez que le numéro ne contient pas d'espaces
3. Utilisez le format international complet
4. Exemple pour la France : `+33123456789` (pas `0612345678`)

### L'email n'est pas accepté

**Problème** : "Email invalide"

**Solutions :**
1. Vérifiez que l'email contient un `@`
2. Vérifiez qu'il y a un nom d'utilisateur avant le `@`
3. Vérifiez qu'il y a un domaine après le `@`
4. Exemple : `utilisateur@example.com`

### Les notifications ne sont pas reçues

**Pour WhatsApp :**
1. Vérifiez que le numéro est correctement configuré
2. Vérifiez que le numéro est associé à un compte WhatsApp actif
3. Vérifiez que les services WhatsApp sont configurés côté serveur
4. Consultez les logs du serveur pour voir les erreurs

**Pour Email :**
1. Vérifiez que l'email est correctement configuré
2. Vérifiez votre dossier spam
3. Vérifiez que les services SMTP sont configurés côté serveur
4. Consultez les logs du serveur pour voir les erreurs

## 📱 Interface utilisateur

### Écran des paramètres

L'écran des paramètres affiche :
- **Profil** : Nom, prénom, email (affichage)
- **Informations personnelles** : Champs éditables
  - Prénom
  - Nom
  - Email (éditable)
  - Téléphone (optionnel)
  - Numéro WhatsApp (optionnel)

### Messages d'aide

Des messages d'aide sont affichés sous chaque champ :
- **Email** : "Utilisé pour les notifications hebdomadaires par email"
- **Téléphone** : "Format international requis (ex: +33123456789)"
- **WhatsApp** : "Format international requis (ex: +33123456789). Utilisé pour les notifications quotidiennes"

### Message de succès

Après avoir enregistré les modifications, un message de succès s'affiche :
- "Profil mis à jour avec succès !"
- Le message disparaît automatiquement après 3 secondes

## ✅ Vérification

Pour vérifier que tout est correctement configuré :

1. **Vérifiez les paramètres** :
   - Allez dans Paramètres
   - Vérifiez que l'email et le numéro WhatsApp sont corrects

2. **Testez la sauvegarde** :
   - Cliquez sur "Modifier"
   - Modifiez un champ
   - Cliquez sur "Enregistrer"
   - Vérifiez le message de succès

3. **Vérifiez les notifications** :
   - Attendez l'heure programmée (20h00)
   - Vérifiez que vous recevez les notifications

## 📚 Ressources

- [Format international des numéros de téléphone](https://en.wikipedia.org/wiki/List_of_country_calling_codes)
- [Documentation WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Guide des notifications](./GUIDE_NOTIFICATIONS.md)

