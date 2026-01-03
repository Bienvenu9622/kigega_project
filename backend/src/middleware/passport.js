const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User } = require('../models');
const { generateToken, generateRefreshToken } = require('./auth');

// Configuration de la stratégie Google OAuth
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Chercher un utilisateur existant avec ce Google ID
    let user = await User.findOne({ where: { googleId: profile.id } });

    if (user) {
      // Utilisateur existe déjà avec Google
      return done(null, user);
    }

    // Chercher un utilisateur avec le même email
    user = await User.findByEmail(profile.emails[0].value);

    if (user) {
      // Lier le compte Google à l'utilisateur existant
      user.googleId = profile.id;
      user.provider = 'google';
      if (!user.emailVerified) {
        user.emailVerified = true; // Email vérifié via Google
      }
      await user.save();
      return done(null, user);
    }

    // Créer un nouvel utilisateur
    const nameParts = profile.displayName.split(' ');
    const firstName = nameParts[0] || profile.name?.givenName || 'Utilisateur';
    const lastName = nameParts.slice(1).join(' ') || profile.name?.familyName || 'Google';

    user = await User.create({
      email: profile.emails[0].value,
      firstName: firstName,
      lastName: lastName,
      password: require('crypto').randomBytes(32).toString('hex'), // Mot de passe aléatoire (non utilisé)
      googleId: profile.id,
      provider: 'google',
      emailVerified: true,
      isActive: true
    });

    return done(null, user);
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
    const user = await User.findByPk(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;

