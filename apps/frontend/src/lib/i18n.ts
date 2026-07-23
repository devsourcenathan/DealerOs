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
