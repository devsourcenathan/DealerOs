import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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

export const Route = createFileRoute('/admin/subscriptions')({
  component: SubscriptionsPage,
});

interface Plan {
  id: number;
  name: string;
}

interface Subscription {
  id: number;
  status: 'trialing' | 'active' | 'past_due' | 'cancelled';
  plan: Plan;
}

interface OrgWithSubscription {
  id: number;
  name: string;
  slug: string | null;
  subscription: Subscription | null;
}

const STATUS_LABELS: Record<string, string> = {
  trialing: 'Essai',
  active: 'Actif',
  past_due: 'Impayé',
  cancelled: 'Annulé',
};

function AssignPlanSheet({ organization, open, setOpen }: { organization: OrgWithSubscription; open: boolean; setOpen: (o: boolean) => void }) {
  const queryClient = useQueryClient();
  const { data: plans } = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: async () => {
      const res = await api.get<Plan[]>('/api/admin/plans');
      return res.data;
    },
  });

  const [planId, setPlanId] = useState(organization.subscription?.plan?.id ? String(organization.subscription.plan.id) : '');
  const [status, setStatus] = useState(organization.subscription?.status || 'active');

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.put(`/api/admin/subscriptions/${organization.id}`, {
        plan_id: Number(planId),
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Abonnement mis à jour');
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ['admin', 'subscriptions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur');
    },
  });

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={`Abonnement — ${organization.name}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!planId) {
          toast.error('Veuillez sélectionner un plan');
          return;
        }
        mutation.mutate();
      }}
      isSubmitting={mutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Plan</Label>
          <Select value={planId} onValueChange={setPlanId}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un plan..." />
            </SelectTrigger>
            <SelectContent>
              {plans?.map((p) => (
                <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Statut</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as Subscription['status'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </FormSheet>
  );
}

function RecordPaymentSheet({ subscription, open, setOpen }: { subscription: Subscription; open: boolean; setOpen: (o: boolean) => void }) {
  const [amountMajor, setAmountMajor] = useState('');
  const [method, setMethod] = useState('bank_transfer');

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/api/admin/subscriptions/${subscription.id}/payments`, {
        amount_minor: Math.round((parseFloat(amountMajor) || 0) * 100),
        method,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Paiement enregistré');
      setOpen(false);
      setAmountMajor('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur');
    },
  });

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title="Enregistrer un paiement d'abonnement"
      onSubmit={(e) => {
        e.preventDefault();
        if (!amountMajor || parseFloat(amountMajor) <= 0) {
          toast.error('Veuillez saisir un montant valide');
          return;
        }
        mutation.mutate();
      }}
      isSubmitting={mutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Montant</Label>
          <Input type="number" step="0.01" min="0" value={amountMajor} onChange={(e) => setAmountMajor(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Moyen de paiement</Label>
          <Select value={method} onValueChange={setMethod}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cash">Espèces</SelectItem>
              <SelectItem value="mobile_money">Mobile Money</SelectItem>
              <SelectItem value="bank_transfer">Virement bancaire</SelectItem>
              <SelectItem value="card">Carte</SelectItem>
              <SelectItem value="other">Autre</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </FormSheet>
  );
}

function SubscriptionsPage() {
  const [assigningOrg, setAssigningOrg] = useState<OrgWithSubscription | null>(null);
  const [payingSubscription, setPayingSubscription] = useState<Subscription | null>(null);

  const { data: organizations, isLoading } = useQuery({
    queryKey: ['admin', 'subscriptions'],
    queryFn: async () => {
      const res = await api.get<OrgWithSubscription[]>('/api/admin/subscriptions');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Abonnements</h1>
        <p className="text-muted-foreground">Gérez le plan et le suivi des paiements de chaque organisation.</p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Organisation</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {organizations?.map((org) => (
            <TableRow key={org.id}>
              <TableCell className="font-medium">{org.name}</TableCell>
              <TableCell>{org.subscription?.plan?.name || '—'}</TableCell>
              <TableCell>{org.subscription ? STATUS_LABELS[org.subscription.status] : '—'}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="outline" size="sm" onClick={() => setAssigningOrg(org)}>
                  {org.subscription ? 'Modifier' : 'Assigner un plan'}
                </Button>
                {org.subscription && (
                  <Button variant="outline" size="sm" onClick={() => setPayingSubscription(org.subscription)}>
                    Paiement
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
          {organizations?.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Aucune organisation.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {assigningOrg && (
        <AssignPlanSheet organization={assigningOrg} open={!!assigningOrg} setOpen={(o) => !o && setAssigningOrg(null)} />
      )}
      {payingSubscription && (
        <RecordPaymentSheet subscription={payingSubscription} open={!!payingSubscription} setOpen={(o) => !o && setPayingSubscription(null)} />
      )}
    </div>
  );
}
