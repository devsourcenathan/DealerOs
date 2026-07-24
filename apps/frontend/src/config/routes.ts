export const AppRoutes = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  SUPPLIERS: '/suppliers',
  CATALOG: '/catalog',
  CLIENTS: '/clients',
  ORDERS: '/orders',
  PUBLICATIONS: '/publications',
  EXPENSES: '/expenses',
  REPORTS: '/reports',

  // Organization
  ORG_SETTINGS: '/organization/settings',
  ORG_TEAM: '/organization/team',
  ORG_ROLES: '/organization/roles',
  ORG_ACTIVITY: '/organization/activity',
  
  // Admin (Super-Admin)
  ADMIN_DASHBOARD: '/admin',
  ADMIN_STORAGE: '/admin/storage',
  ADMIN_PLANS: '/admin/plans',
  ADMIN_SUBSCRIPTIONS: '/admin/subscriptions',
} as const;

export type AppRoute = typeof AppRoutes[keyof typeof AppRoutes];
