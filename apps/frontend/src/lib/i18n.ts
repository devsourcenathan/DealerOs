import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Déclaration de ressources locales simples pour la fondation
const resources = {
  fr: {
    translation: {
      app: {
        title: 'DealerOS',
        description: 'Frontend SPA (Vite + React)',
      },
      auth: {
        login: {
          title: 'Connexion',
          description: 'Entrez vos identifiants pour accéder à DealerOS',
          email: 'Email',
          password: 'Mot de passe',
          submit: 'Se connecter',
          submitting: 'Connexion...',
          no_account: 'Pas encore de compte ?',
          create_org: 'Créer une organisation',
          invalid_credentials: 'Identifiants incorrects',
        },
        register: {
          title: 'Créer une organisation',
          description: 'Inscrivez-vous pour créer votre instance DealerOS',
          name: 'Nom complet',
          email: 'Email',
          password: 'Mot de passe',
          password_confirmation: 'Confirmer le mot de passe',
          submit: "S'inscrire",
          submitting: 'Création...',
          has_account: 'Déjà un compte ?',
          login_link: 'Se connecter',
          error: "Erreur lors de l'inscription",
        },
        layout: {
          logout: 'Déconnexion',
        },
      },
      errors: {
        unauthorized: 'Vous devez être connecté pour accéder à cette page.',
      },
    },
  },
  en: {
    translation: {
      app: {
        title: 'DealerOS',
        description: 'Frontend SPA (Vite + React)',
      },
      auth: {
        login: {
          title: 'Login',
          description: 'Enter your credentials to access DealerOS',
          email: 'Email',
          password: 'Password',
          submit: 'Log in',
          submitting: 'Logging in...',
          no_account: "Don't have an account?",
          create_org: 'Create an organization',
          invalid_credentials: 'Invalid credentials',
        },
        register: {
          title: 'Create an organization',
          description: 'Sign up to create your DealerOS instance',
          name: 'Full Name',
          email: 'Email',
          password: 'Password',
          password_confirmation: 'Confirm Password',
          submit: 'Sign up',
          submitting: 'Creating...',
          has_account: 'Already have an account?',
          login_link: 'Log in',
          error: 'Error during registration',
        },
        layout: {
          logout: 'Logout',
        },
      },
      errors: {
        unauthorized: 'You must be logged in to access this page.',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'fr', // Langue par défaut selon la charte
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React s'occupe déjà d'échapper les valeurs (XSS)
  },
});

export default i18n;
