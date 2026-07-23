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

import { Link } from '@tanstack/react-router';
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  ShieldCheck, 
  ActivitySquare,
  LogOut,
  Building
} from 'lucide-react';

function AuthenticatedLayout() {
  const { logout, user } = Route.useRouteContext().auth;
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b">
          <Building className="w-6 h-6 mr-2 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">DealerOS</h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link 
            to="/" 
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted"
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            {t('dashboard.title', 'Tableau de bord')}
          </Link>
          
          <div className="pt-6 pb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Organisation
          </div>
          
          <Link 
            to="/organization/settings" 
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted"
          >
            <Settings className="w-5 h-5 mr-3" />
            Paramètres
          </Link>
          
          <Link 
            to="/organization/team" 
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted"
          >
            <Users className="w-5 h-5 mr-3" />
            Équipe
          </Link>

          <Link 
            to="/organization/roles" 
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted"
          >
            <ShieldCheck className="w-5 h-5 mr-3" />
            Rôles & Permissions
          </Link>

          <Link 
            to="/organization/activity" 
            className="flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors [&.active]:bg-primary/10 [&.active]:text-primary hover:bg-muted"
          >
            <ActivitySquare className="w-5 h-5 mr-3" />
            Journal d'activités
          </Link>
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center px-3 py-2 mb-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => logout.mutate()}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-destructive rounded-md hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            {t('auth.layout.logout')}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header (optional, keeping it simple for now) */}
        <header className="h-16 md:hidden flex items-center px-4 border-b bg-background">
          <h1 className="text-xl font-bold tracking-tight">DealerOS</h1>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
