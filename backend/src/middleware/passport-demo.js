const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

// Configuration de la stratégie Google OAuth pour le mode démo
// Cette version fonctionne avec les données en mémoire au lieu de Sequelize
let users = null; // Sera injecté depuis demo-server-secure.js

function initializePassportDemo(usersArray) {
  users = usersArray;

  // Configuration de la stratégie Google OAuth
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      if (!users) {
        return done(new Error('Users array not initialized'), null);
      }

      // Chercher un utilisateur existant avec ce Google ID
      let user = users.find(u => u.googleId === profile.id);

      if (user) {
        // Utilisateur existe déjà avec Google
        return done(null, user);
      }

      // Chercher un utilisateur avec le même email
      user = users.find(u => u.email.toLowerCase() === profile.emails[0].value.toLowerCase());

      if (user) {
        // Lier le compte Google à l'utilisateur existant
        user.googleId = profile.id;
        user.provider = 'google';
        return done(null, user);
      }

      // Créer un nouvel utilisateur (sera ajouté dans le callback)
      const nameParts = profile.displayName.split(' ');
      const firstName = nameParts[0] || profile.name?.givenName || 'Utilisateur';
      const lastName = nameParts.slice(1).join(' ') || profile.name?.familyName || 'Google';

      const newUser = {
        id: (users.length + 1).toString(),
        email: profile.emails[0].value,
        firstName: firstName,
        lastName: lastName,
        password: require('crypto').randomBytes(32).toString('hex'), // Mot de passe aléatoire (non utilisé)
        googleId: profile.id,
        provider: 'google',
        phoneNumber: null,
        whatsappNumber: null,
        country: 'BI', // Burundi par défaut
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // L'utilisateur sera ajouté dans le callback du serveur
      return done(null, newUser);
    } catch (error) {
      console.error('Erreur lors de l\'authentification Google:', error);
      return done(error, null);
    }
  }));

  // Sérialisation de l'utilisateur pour la session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Désérialisation de l'utilisateur depuis la session
  passport.deserializeUser(async (id, done) => {
    try {
      if (!users) {
        return done(new Error('Users array not initialized'), null);
      }
      const user = users.find(u => String(u.id) === String(id));
      done(null, user || null);
    } catch (error) {
      done(error, null);
    }
  });

  return passport;
}

module.exports = initializePassportDemo;

