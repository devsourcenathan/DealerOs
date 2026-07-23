import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/_authenticated/publications')({
  component: () => <div className="p-4">Publications</div>
});
