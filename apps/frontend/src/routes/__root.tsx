import { Outlet, createRootRouteWithContext } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { Suspense } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';

interface MyRouterContext {
  auth: any; // We'll type this properly later or just use any for now
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => (
    <>
      <Outlet />
      {import.meta.env.DEV ? (
        <Suspense fallback={null}>
          <TanStackRouterDevtools position="bottom-right" />
        </Suspense>
      ) : null}
      <Toaster position="top-right" richColors />
    </>
  ),
});
