import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/commandes')({
  component: () => <div className="p-4">Commandes</div>
});
