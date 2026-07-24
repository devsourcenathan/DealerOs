import { createFileRoute, redirect, Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ context }) => {
    // We expect auth context to be passed in from router root
    if (!context.auth.user) {
      throw redirect({
        to: '/login',
      });
    }
  },
  component: AuthenticatedLayout,
});

import { Link, useLocation } from '@tanstack/react-router';
import { useOrders } from '@/features/orders/api/orders';
import { 
  LayoutDashboard, 
  Truck, 
  Package, 
  Users, 
  Receipt, 
  Sparkles,
  Settings,
  ShieldCheck,
  ActivitySquare,
  LogOut,
  Bell,
  Search,
  User,
  Globe,
  Wallet,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { AppRoutes } from '@/config/routes';

function AuthenticatedLayout() {
  const { logout, user } = Route.useRouteContext().auth;
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { data: orders } = useOrders();
  const pendingOrdersCount = orders?.filter((order) => order.status === 'pending').length ?? 0;

  const roleName = user?.roles?.[0]?.name || 'owner';
  const isSystemAdmin = roleName === 'owner' || roleName === 'admin';

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex h-screen w-full bg-background font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] bg-card border-r flex flex-col hidden md:flex shrink-0">
        {/* Brand */}
        <div className="h-[64px] flex flex-col justify-center px-5 border-b shrink-0">
          <h1 className="text-lg font-bold tracking-tight leading-tight">DealerOS</h1>
          <p className="text-[11px] text-muted-foreground">Revendeur multi-secteurs</p>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
            {/* Aperçu */}
            <div className="space-y-1">
              <div className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {t('navigation.sections.overview')}
              </div>
              <Link to={AppRoutes.HOME} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <LayoutDashboard className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.dashboard')}
              </Link>
            </div>

            {/* Activité */}
            <div className="space-y-1">
              <div className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {t('navigation.sections.activity')}
              </div>
              <Link to={AppRoutes.SUPPLIERS} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Truck className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.suppliers')}
              </Link>
              <Link to={AppRoutes.CATALOG} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Package className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.catalog')}
              </Link>
              <Link to={AppRoutes.CLIENTS} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Users className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.clients')}
              </Link>
              <Link to={AppRoutes.ORDERS} className="flex items-center justify-between px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <div className="flex items-center">
                  <Receipt className="w-[18px] h-[18px] mr-3" />
                  {t('navigation.links.orders')}
                </div>
                {pendingOrdersCount > 0 && (
                  <span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pendingOrdersCount}</span>
                )}
              </Link>
              <Link to={AppRoutes.PUBLICATIONS} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Sparkles className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.publications')}
              </Link>
            </div>

            {/* Finance */}
            <div className="space-y-1">
              <div className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {t('navigation.sections.finance')}
              </div>
              <Link to={AppRoutes.EXPENSES} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Wallet className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.expenses')}
              </Link>
              <Link to={AppRoutes.REPORTS} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <BarChart3 className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.reports')}
              </Link>
            </div>

            {/* Système */}
            <div className="space-y-1">
              <div className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                {t('navigation.sections.system')}
              </div>
              <Link to={AppRoutes.ORG_SETTINGS} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Settings className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.settings')}
              </Link>
              <Link to={AppRoutes.ORG_TEAM} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <Users className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.team')}
              </Link>
              <Link to={AppRoutes.ORG_ROLES} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <ShieldCheck className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.roles')}
              </Link>
              <Link to={AppRoutes.ORG_ACTIVITY} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted">
                <ActivitySquare className="w-[18px] h-[18px] mr-3" />
                {t('navigation.links.activity_log')}
              </Link>
            </div>
            {/* Super Admin / Tech Admin Section */}
            {isSystemAdmin && (
              <div className="space-y-1 mt-6">
                <h3 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {t('navigation.sections.system')}
                </h3>
                <a href="http://localhost:8000/pulse" target="_blank" rel="noopener noreferrer" className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors hover:bg-muted">
                  <Sparkles className="w-[18px] h-[18px] mr-3" />
                  {t('navigation.links.observability')}
                </a>
              </div>
            )}
            
            {/* Global Admin Link */}
            {(user?.roles?.some((r: any) => r.name === 'super-admin') || user?.id === 1 || user?.id === 2) && (
              <div className="space-y-1 mt-6">
                <Link to={AppRoutes.ADMIN_DASHBOARD} className="flex items-center px-3 py-2 text-[13px] font-medium rounded-md transition-colors text-destructive bg-destructive/10 hover:bg-destructive/20">
                  <Globe className="w-[18px] h-[18px] mr-3" />
                  {t('navigation.links.super_admin')}
                </Link>
              </div>
            )}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Topbar */}
          <header className="h-[64px] border-b flex items-center justify-between px-6 bg-card shrink-0">
            {/* Left Topbar */}
            <div className="flex items-center gap-4 flex-1">
              <h2 className="text-[15px] font-bold text-foreground">
                {location.pathname === '/' ? 'Tableau de bord' 
                  : location.pathname.includes('/team') ? 'Équipe'
                  : location.pathname.includes('/roles') ? 'Rôles'
                  : 'Dashboard'}
              </h2>
            </div>
            
            {/* Right Topbar */}
            <div className="flex items-center gap-4">
              <div className="relative hidden md:block w-64">
                <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Rechercher..."
                  className="w-full bg-muted/50 pl-8 h-9 text-[13px] rounded-md border-transparent focus-visible:border-primary focus-visible:bg-background"
                />
              </div>

              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
                    <Globe className="h-[18px] w-[18px]" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => changeLanguage('fr')}>
                    Français
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('en')}>
                    English
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground relative">
                    <Bell className="h-[18px] w-[18px]" />
                    <NotificationBadge />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <NotificationList />
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="h-6 w-px bg-border mx-1"></div>
              
              {/* User Profile Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 p-1.5 rounded-md transition-colors">
                    <div className="text-right hidden sm:block">
                      <p className="text-[13px] font-bold leading-tight">{user?.name || 'Utilisateur'}</p>
                      <p className="text-[11px] text-muted-foreground capitalize">{roleName}</p>
                    </div>
                    <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profil</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout.mutate()} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Déconnexion</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          
          {/* Outlet Content Container */}
          <div className="flex-1 overflow-y-auto p-6 bg-background">
            <Outlet />
          </div>
        </main>
      </div>
  );
}

// -- Components for Notifications --
import { useNotifications } from '@/hooks/useNotifications';

function NotificationBadge() {
  const { unreadCount } = useNotifications();
  if (unreadCount === 0) return null;
  return (
    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
  );
}

function NotificationList() {
  const { data, isLoading, markAllAsRead, markAsRead } = useNotifications();

  if (isLoading) {
    return <div className="p-4 text-center text-sm text-muted-foreground">Chargement...</div>;
  }

  const notifications = data?.data || [];

  return (
    <>
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <span className="font-semibold text-sm">Notifications</span>
        {notifications.some(n => !n.read_at) && (
          <Button variant="link" className="text-[11px] h-auto p-0" onClick={() => markAllAsRead.mutate()}>
            Tout marquer comme lu
          </Button>
        )}
      </div>
      <div className="max-h-64 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            Aucune notification
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n.id} 
              className={cn(
                "px-4 py-3 border-b hover:bg-muted/50 cursor-pointer",
                !n.read_at && "bg-muted/20"
              )}
              onClick={() => {
                if (!n.read_at) markAsRead.mutate(n.id);
              }}
            >
              <p className="text-[13px] font-medium leading-tight">{n.data?.message || 'Nouvelle notification'}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</p>
            </div>
          ))
        )}
      </div>
      <div className="p-2 border-t text-center">
        <Button variant="ghost" className="w-full text-[12px] h-8">Voir toutes les notifications</Button>
      </div>
    </>
  );
}
