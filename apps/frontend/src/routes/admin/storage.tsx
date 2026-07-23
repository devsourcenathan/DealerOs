import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { FormSheet } from '@/components/shared/FormSheet';
import { useState } from 'react';
import { Database, CheckCircle2, XCircle } from 'lucide-react';

export const Route = createFileRoute('/admin/storage')({
  component: StorageProvidersPage,
});

function StorageProviderForm({ provider, open, setOpen }: { provider?: any, open: boolean, setOpen: (o: boolean) => void }) {
  const [formData, setFormData] = useState(
    provider 
      ? { name: provider.name, driver: provider.driver, credentials: provider.credentials, is_active: provider.is_active } 
      : { name: '', driver: 's3', credentials: { key: '', secret: '', region: '', bucket: '', endpoint: '', url: '' }, is_active: false }
  );
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (provider) {
        const res = await api.put(`/api/admin/storage-providers/${provider.id}`, data);
        return res.data;
      } else {
        const res = await api.post('/api/admin/storage-providers', data);
        return res.data;
      }
    },
    onSuccess: () => {
      toast.success(provider ? 'Fournisseur mis à jour' : 'Fournisseur ajouté');
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin', 'storage-providers'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={provider ? "Modifier le fournisseur" : "Nouveau fournisseur de stockage"}
      onSubmit={handleSubmit}
      isSubmitting={mutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Nom (ex: S3 Europe, Cloudflare R2)</Label>
          <Input 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })} 
            required 
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Access Key ID</Label>
            <Input 
              value={formData.credentials.key} 
              onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, key: e.target.value } })} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label>Secret Access Key</Label>
            <Input 
              type="password"
              value={formData.credentials.secret} 
              onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, secret: e.target.value } })} 
              required={!provider} 
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Bucket</Label>
            <Input 
              value={formData.credentials.bucket} 
              onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, bucket: e.target.value } })} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label>Région (ex: eu-west-3, auto)</Label>
            <Input 
              value={formData.credentials.region} 
              onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, region: e.target.value } })} 
              required 
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Endpoint (Obligatoire pour R2, Minio)</Label>
          <Input 
            value={formData.credentials.endpoint} 
            onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, endpoint: e.target.value } })} 
          />
        </div>
        <div className="space-y-2">
          <Label>URL publique (ex: https://pub-xxx.r2.dev)</Label>
          <Input 
            value={formData.credentials.url} 
            onChange={e => setFormData({ ...formData, credentials: { ...formData.credentials, url: e.target.value } })} 
          />
        </div>

        <div className="flex items-center space-x-2 pt-4">
          <input 
            type="checkbox" 
            id="is_active" 
            className="rounded border-gray-300 text-primary focus:ring-primary"
            checked={formData.is_active}
            onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
          />
          <Label htmlFor="is_active" className="font-medium cursor-pointer">Définir comme fournisseur actif par défaut</Label>
        </div>
      </div>
    </FormSheet>
  );
}

function StorageProvidersPage() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: providers, isLoading } = useQuery({
    queryKey: ['admin', 'storage-providers'],
    queryFn: async () => {
      const res = await api.get('/api/admin/storage-providers');
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/storage-providers/${id}`);
    },
    onSuccess: () => {
      toast.success('Fournisseur supprimé');
      queryClient.invalidateQueries({ queryKey: ['admin', 'storage-providers'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fournisseurs de Stockage</h1>
          <p className="text-muted-foreground">
            Configurez les comptes AWS S3, Cloudflare R2 ou Minio pour toute la plateforme.
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <Database className="w-4 h-4 mr-2" />
          Ajouter un fournisseur
        </Button>
        <StorageProviderForm open={isAddOpen} setOpen={setIsAddOpen} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {providers?.map((provider: any) => (
          <Card key={provider.id} className={provider.is_active ? 'border-primary shadow-sm' : ''}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  {provider.name}
                  {provider.is_active && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                </CardTitle>
                <CardDescription>
                  Driver: {provider.driver} | Région: {provider.credentials?.region}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm mt-2 mb-4 text-muted-foreground break-all">
                Bucket: {provider.credentials?.bucket}
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex-1"
                  onClick={() => alert('Modification (à implémenter via state)')}
                >
                  Modifier
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => {
                    if(confirm('Supprimer définitivement ce fournisseur ?')) {
                      deleteMutation.mutate(provider.id);
                    }
                  }}
                >
                  <XCircle className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {providers?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground border rounded-lg border-dashed">
            Aucun fournisseur configuré. Les utilisateurs ne pourront pas uploader de médias.
          </div>
        )}
      </div>
    </div>
  );
}
