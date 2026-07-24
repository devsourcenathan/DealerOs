import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/orders')({
  component: () => <div className="p-4">Commandes</div>
});
