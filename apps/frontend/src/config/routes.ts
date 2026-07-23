export const AppRoutes = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  SUPPLIERS: '/fournisseurs',
  CATALOG: '/catalogue',
  CLIENTS: '/clients',
  ORDERS: '/commandes',
  PUBLICATIONS: '/publications',
  
  // Organization
  ORG_SETTINGS: '/organization/settings',
  ORG_TEAM: '/organization/team',
  ORG_ROLES: '/organization/roles',
  ORG_ACTIVITY: '/organization/activity',
  
  // Admin (Super-Admin)
  ADMIN_DASHBOARD: '/admin',
  ADMIN_STORAGE: '/admin/storage',
} as const;

export type AppRoute = typeof AppRoutes[keyof typeof AppRoutes];
