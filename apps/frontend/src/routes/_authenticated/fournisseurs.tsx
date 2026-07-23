import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/fournisseurs')({
  component: () => <div className="p-4">Fournisseurs</div>
});
