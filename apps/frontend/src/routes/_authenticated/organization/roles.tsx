import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/organization/roles')({
  component: RolesPage,
});

function AddRoleDialog() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '' });
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/api/organization/roles', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Rôle créé avec succès');
      setOpen(false);
      setFormData({ name: '' });
      queryClient.invalidateQueries({ queryKey: ['organization', 'roles'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Erreur lors de la création");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Veuillez renseigner le nom du rôle');
      return;
    }
    addMutation.mutate(formData);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>Créer un rôle</Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Créer un nouveau rôle</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom du rôle</Label>
            <Input
              id="name"
              placeholder="ex: Manager, Vendeur..."
              value={formData.name}
              onChange={(e) => setFormData({ name: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full" disabled={addMutation.isPending}>
            {addMutation.isPending ? 'Création...' : 'Créer'}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function RoleActions({ role }: { role: any }) {
  const queryClient = useQueryClient();
  
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/api/organization/roles/${role.id}`);
    },
    onSuccess: () => {
      toast.success('Rôle supprimé');
      queryClient.invalidateQueries({ queryKey: ['organization', 'roles'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Ouvrir le menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => alert('Modification (à implémenter)')}>
          Renommer
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => {
            if (confirm(`Êtes-vous sûr de vouloir supprimer le rôle ${role.name} ?`)) {
              deleteMutation.mutate();
            }
          }}
          className="text-destructive focus:text-destructive"
        >
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RolesPage() {
  const { data: roles, isLoading } = useQuery({
    queryKey: ['organization', 'roles'],
    queryFn: async () => {
      const res = await api.get('/api/organization/roles');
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
        <AddRoleDialog />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {roles?.map((role: any) => (
          <Card key={role.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="capitalize">{role.name}</CardTitle>
                <CardDescription>
                  {role.permissions?.length || 0} permissions accordées
                </CardDescription>
              </div>
              <RoleActions role={role} />
            </CardHeader>
            <CardContent>
              <Button variant="link" className="px-0">
                Modifier les permissions
              </Button>
            </CardContent>
          </Card>
        ))}
        {roles?.length === 0 && (
          <div className="text-muted-foreground">Aucun rôle trouvé.</div>
        )}
      </div>
    </div>
  );
}
