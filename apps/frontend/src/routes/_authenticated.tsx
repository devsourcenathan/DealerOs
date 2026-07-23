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

function AuthenticatedLayout() {
  const { logout, user } = Route.useRouteContext().auth;
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">DealerOS</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {user?.name} ({user?.roles?.join(', ')})
          </span>
          <button
            onClick={() => logout.mutate()}
            className="text-sm font-medium hover:underline text-primary"
          >
            {t('auth.layout.logout')}
          </button>
        </div>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
