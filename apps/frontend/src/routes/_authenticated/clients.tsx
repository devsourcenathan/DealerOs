import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/clients')({
  component: () => <div className="p-4">Clients</div>
});
