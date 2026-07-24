import { createFileRoute, Outlet, Link } from '@tanstack/react-router';
import { useAuth } from '@/features/auth/api/useAuth';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Database, LogOut, Layers, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AppRoutes } from '@/config/routes';

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    // Basic protection: normally we would check the 'super-admin' role here or in the backend
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  // Protect global admin layout
  if (!user) {
    return null; // Will redirect via auth listener
  }

  const isSuperAdmin = user?.roles?.some((r: any) => r.name === 'super-admin') || user?.id === 1 || user?.id === 2; // Fallback for dev

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-destructive">{t('admin.access_denied')}</h1>
          <p>{t('admin.access_denied_desc')}</p>
          <Button asChild>
            <Link to={AppRoutes.HOME}>{t('admin.back_home')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-950 text-white flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <span className="font-bold text-lg tracking-tight">DealerOS <span className="text-primary">Admin</span></span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            to={AppRoutes.ADMIN_DASHBOARD}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors [&.active]:bg-white/10 [&.active]:text-primary"
          >
            <LayoutDashboard className="h-4 w-4" />
            {t('navigation.links.dashboard')}
          </Link>
          <Link
            to={AppRoutes.ADMIN_STORAGE}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors [&.active]:bg-white/10 [&.active]:text-primary"
          >
            <Database className="h-4 w-4" />
            {t('navigation.links.storage_providers')}
          </Link>
          <Link
            to={AppRoutes.ADMIN_PLANS}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors [&.active]:bg-white/10 [&.active]:text-primary"
          >
            <Layers className="h-4 w-4" />
            Plans
          </Link>
          <Link
            to={AppRoutes.ADMIN_SUBSCRIPTIONS}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors [&.active]:bg-white/10 [&.active]:text-primary"
          >
            <CreditCard className="h-4 w-4" />
            Abonnements
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="text-sm font-medium mb-4 px-3 truncate">{user.email}</div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-white hover:bg-white/10 hover:text-white"
            onClick={() => logout.mutate()}
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t('auth.layout.logout')}
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
