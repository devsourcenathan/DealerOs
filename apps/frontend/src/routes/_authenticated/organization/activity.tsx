import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';

export const Route = createFileRoute('/_authenticated/organization/activity')({
  component: ActivityPage,
});

function ActivityPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['organization', 'activity-logs'],
    queryFn: async () => {
      const res = await api.get('/api/organization/activity-logs');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  const logs = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Journal d'activités</h2>
        <p className="text-muted-foreground">
          Historique des actions effectuées par les membres de votre organisation.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm">
              <thead className="[&_tr]:border-b bg-muted/30">
                <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Utilisateur</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Action</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Détails</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-muted-foreground">Aucune activité récente.</td>
                  </tr>
                ) : (
                  logs.map((log: any) => (
                    <tr key={log.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                      <td className="p-4 align-middle whitespace-nowrap text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 align-middle font-medium">
                        {log.causer ? log.causer.name : 'Système'}
                      </td>
                      <td className="p-4 align-middle">
                        <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary">
                          {log.description}
                        </span>
                      </td>
                      <td className="p-4 align-middle text-muted-foreground text-xs">
                        {log.subject_type ? log.subject_type.split('\\').pop() : ''} #{log.subject_id}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
