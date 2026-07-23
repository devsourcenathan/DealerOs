import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const Route = createFileRoute('/_authenticated/organization/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const { data: organization, isLoading } = useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get('/api/organization/settings');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Paramètres de l'organisation</h2>
        <p className="text-muted-foreground">
          Gérez les informations de votre entreprise, devises et taxes.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profil de l'entreprise</CardTitle>
          <CardDescription>
            Les informations de base de votre entreprise.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Nom de l'entreprise</label>
              <div className="mt-1 p-2 bg-muted rounded-md">{organization?.name}</div>
            </div>
            {/* Form to edit would go here */}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
