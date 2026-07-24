import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { FormSheet } from '@/components/shared/FormSheet';
import { useState } from 'react';
import { Layers, Trash2 } from 'lucide-react';
import { useCurrencies } from '@/hooks/useCurrencies';
import { formatMoney, toMinorUnits, toMajorUnits } from '@/lib/money';

export const Route = createFileRoute('/admin/plans')({
  component: PlansPage,
});

interface Plan {
  id: number;
  name: string;
  price_minor: number;
  currency_code: string;
  billing_period: 'monthly' | 'yearly';
  max_products: number | null;
  max_users: number | null;
  is_active: boolean;
}

function PlanForm({ plan, open, setOpen }: { plan?: Plan; open: boolean; setOpen: (o: boolean) => void }) {
  const { data: currencies } = useCurrencies();
  const currency = currencies?.find((c) => c.code === (plan?.currency_code || currencies?.[0]?.code));
  const decimalPlaces = currency?.decimal_places ?? 2;

  const [name, setName] = useState(plan?.name || '');
  const [priceMajor, setPriceMajor] = useState(plan ? String(toMajorUnits(plan.price_minor, decimalPlaces)) : '');
  const [currencyCode, setCurrencyCode] = useState(plan?.currency_code || currencies?.[0]?.code || '');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>(plan?.billing_period || 'monthly');
  const [maxProducts, setMaxProducts] = useState(plan?.max_products != null ? String(plan.max_products) : '');
  const [maxUsers, setMaxUsers] = useState(plan?.max_users != null ? String(plan.max_users) : '');

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const selectedCurrency = currencies?.find((c) => c.code === currencyCode);
      const data = {
        name,
        price_minor: toMinorUnits(parseFloat(priceMajor) || 0, selectedCurrency?.decimal_places ?? 2),
        currency_code: currencyCode,
        billing_period: billingPeriod,
        max_products: maxProducts ? parseInt(maxProducts, 10) : null,
        max_users: maxUsers ? parseInt(maxUsers, 10) : null,
      };
      if (plan) {
        const res = await api.put(`/api/admin/plans/${plan.id}`, data);
        return res.data;
      }
      const res = await api.post('/api/admin/plans', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success(plan ? 'Plan mis à jour' : 'Plan créé');
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    },
  });

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={plan ? 'Modifier le plan' : 'Nouveau plan'}
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
      isSubmitting={mutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Nom</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Prix</Label>
            <Input type="number" step="0.01" min="0" value={priceMajor} onChange={(e) => setPriceMajor(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Devise</Label>
            <Select value={currencyCode} onValueChange={setCurrencyCode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies?.map((c) => (
                  <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Période de facturation</Label>
          <Select value={billingPeriod} onValueChange={(v) => setBillingPeriod(v as 'monthly' | 'yearly')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Mensuel</SelectItem>
              <SelectItem value="yearly">Annuel</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Produits max (vide = illimité)</Label>
            <Input type="number" min="0" value={maxProducts} onChange={(e) => setMaxProducts(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Utilisateurs max (vide = illimité)</Label>
            <Input type="number" min="0" value={maxUsers} onChange={(e) => setMaxUsers(e.target.value)} />
          </div>
        </div>
      </div>
    </FormSheet>
  );
}

function PlansPage() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const queryClient = useQueryClient();
  const { data: currencies } = useCurrencies();

  const { data: plans, isLoading } = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: async () => {
      const res = await api.get<Plan[]>('/api/admin/plans');
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/plans/${id}`);
    },
    onSuccess: () => {
      toast.success('Plan supprimé');
      queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plans d'abonnement</h1>
          <p className="text-muted-foreground">Gérez les offres proposées aux organisations.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>
          <Layers className="w-4 h-4 mr-2" />
          Nouveau plan
        </Button>
        <PlanForm open={isAddOpen} setOpen={setIsAddOpen} />
        {editingPlan && (
          <PlanForm plan={editingPlan} open={!!editingPlan} setOpen={(o) => !o && setEditingPlan(null)} />
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans?.map((plan) => {
          const currency = currencies?.find((c) => c.code === plan.currency_code);
          return (
            <Card key={plan.id}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  {formatMoney(plan.price_minor, currency?.decimal_places ?? 2, currency?.symbol ?? plan.currency_code)}
                  {' / '}
                  {plan.billing_period === 'monthly' ? 'mois' : 'an'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground mb-4 space-y-1">
                  <div>Produits max: {plan.max_products ?? 'Illimité'}</div>
                  <div>Utilisateurs max: {plan.max_users ?? 'Illimité'}</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditingPlan(plan)}>
                    Modifier
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm('Supprimer définitivement ce plan ?')) {
                        deleteMutation.mutate(plan.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {plans?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground border rounded-lg border-dashed">
            Aucun plan configuré.
          </div>
        )}
      </div>
    </div>
  );
}
