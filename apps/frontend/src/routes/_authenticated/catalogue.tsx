import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/catalogue')({
  component: () => <div className="p-4">Catalogue</div>
});
