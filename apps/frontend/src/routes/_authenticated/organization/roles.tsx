import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const Route = createFileRoute('/_authenticated/organization/roles')({
  component: RolesPage,
});

function RolesPage() {
  const { data: roles, isLoading } = useQuery({
    queryKey: ['organization', 'roles'],
    queryFn: async () => {
      const res = await api.get('/organization/roles');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Rôles et Permissions</h2>
          <p className="text-muted-foreground">
            Gérez les rôles de votre équipe et définissez ce qu'ils peuvent faire.
          </p>
        </div>
        <button className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md text-sm font-medium transition-colors">
          Créer un rôle
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {roles?.map((role: any) => (
          <Card key={role.id}>
            <CardHeader>
              <CardTitle className="capitalize">{role.name}</CardTitle>
              <CardDescription>
                {role.permissions?.length || 0} permissions accordées
              </CardDescription>
            </CardHeader>
            <CardContent>
              <button className="text-sm text-primary hover:underline font-medium">
                Modifier les permissions
              </button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
