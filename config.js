// Configuration de l'application GVS+

const CONFIG = {
  // URLs API
  API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:3000',
  
  // Authentification
  AUTH_TOKEN_KEY: 'gvsplus_auth_token',
  USER_KEY: 'gvsplus_user',
  ADMIN_SESSION_KEY: 'gvsplus_admin',
  
  // Cache
  CACHE_VERSION: 'gvsplus-v1',
  CACHE_DURATION: 3600000, // 1 heure en ms
  
  // Admin
  ADMIN_PASSWORD: 'GVS+2026', // À changer en production
  
  // Notifications
  NOTIFICATION_TIMEOUT: 3000, // 3 secondes
  
  // Validation
  MIN_PASSWORD_LENGTH: 6,
  MIN_NAME_LENGTH: 2,
  
  // Limites
  MAX_FILE_SIZE: 5242880, // 5 MB
  MAX_IMAGE_COUNT: 10,
  
  // Endpoints API
  ENDPOINTS: {
    // Auth
    LOGIN: '/api/login',
    SIGNUP: '/api/signup',
    LOGOUT: '/api/logout',
    
    // Data
    FORMATIONS: '/api/formations',
    ANNOUNCEMENTS: '/api/announcements',
    COURSES: '/api/courses',
    STATS: '/api/stats',
    
    // Admin
    ADMIN_LOGIN: '/api/admin/login',
    ADMIN_FORMATIONS: '/api/admin/formations',
    ADMIN_ANNOUNCEMENTS: '/api/admin/announcements',
    ADMIN_COURSES: '/api/admin/courses',
    ADMIN_BANNERS: '/api/admin/banners',
    ADMIN_SETTINGS: '/api/admin/settings',
    ADMIN_PASSWORD: '/api/admin/password',
    ADMIN_USERS: '/api/admin/users',
    ADMIN_INSCRIPTIONS: '/api/admin/inscriptions'
  },
  
  // Couleurs du thème
  THEME: {
    primary: '#0066CC',
    secondary: '#FF9800',
    success: '#4CAF50',
    danger: '#F44336',
    warning: '#FFC107'
  },
  
  // Réseaux sociaux
  SOCIAL_MEDIA: {
    whatsapp: 'https://wa.me/22901905993',
    facebook: 'https://facebook.com/gvsplus',
    tiktok: 'https://tiktok.com/@gvsplus',
    instagram: 'https://instagram.com/gvsplus'
  }
};

// Export pour Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
