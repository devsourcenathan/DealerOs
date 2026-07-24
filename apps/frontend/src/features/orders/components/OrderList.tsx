import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { FormSheet } from '@/components/shared/FormSheet';
import { toast } from 'sonner';
import {
  type OrderStatus,
  ORDER_ALLOWED_TRANSITIONS,
  useOrder,
  useOrders,
  useUpdateOrder,
  useUpdateOrderStatus,
} from '@/features/orders/api/orders';
import { formatMoney } from '@/lib/money';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { PaymentsCard } from '@/features/orders/components/PaymentsCard';
import api from '@/lib/api';
import { FileText } from 'lucide-react';

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation();
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_STYLES[status]}`}>
      {t(`orders.status.${status}`, status)}
    </span>
  );
}

function OrderDetailSheet({ orderId, open, onOpenChange }: { orderId: number; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const { data: order } = useOrder(orderId);
  const currency = useOrganizationCurrency();
  const updateMutation = useUpdateOrder();
  const statusMutation = useUpdateOrderStatus();

  const [form, setForm] = useState<null | { delivery_address: string; delivery_city: string; carrier: string; tracking_number: string; notes: string }>(null);

  useEffect(() => {
    if (order && !form) {
      setForm({
        delivery_address: order.delivery_address || '',
        delivery_city: order.delivery_city || '',
        carrier: order.carrier || '',
        tracking_number: order.tracking_number || '',
        notes: order.notes || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  if (!order || !form) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { id: order.id, ...form },
      {
        onSuccess: () => {
          toast.success(t('orders.update_success', 'Commande mise à jour'));
          onOpenChange(false);
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  const nextStatuses = ORDER_ALLOWED_TRANSITIONS[order.status] || [];

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('orders.detail_title', 'Commande {{number}}', { number: order.order_number })}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <StatusBadge status={order.status} />
          <div className="flex gap-2">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={status === 'cancelled' ? 'destructive' : 'outline'}
                disabled={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate(
                    { id: order.id, status },
                    {
                      onSuccess: () => toast.success(t('orders.status_updated', 'Statut mis à jour')),
                      onError: (error: any) => toast.error(error.response?.data?.message || t('common.error', 'Erreur')),
                    },
                  )
                }
              >
                {t(`orders.status.${status}`, status)}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">{t('orders.client_label', 'Client')}</span><span>{order.client?.name}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">{t('orders.subtotal_label', 'Sous-total')}</span><span>{formatMoney(order.subtotal_minor, currency.decimal_places, currency.symbol)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">{t('orders.tax_label', 'Taxe')}</span><span>{formatMoney(order.tax_minor, currency.decimal_places, currency.symbol)}</span></div>
          <div className="flex justify-between font-semibold"><span>{t('orders.total_label', 'Total')}</span><span>{formatMoney(order.total_minor, currency.decimal_places, currency.symbol)}</span></div>
        </div>

        <Button type="button" variant="outline" size="sm" asChild>
          <a href={`${api.defaults.baseURL}/organization/orders/${order.id}/invoice.pdf`} target="_blank" rel="noopener noreferrer">
            <FileText className="h-4 w-4 mr-1" />
            {t('orders.generate_invoice', 'Générer la facture')}
          </a>
        </Button>

        <PaymentsCard order={order} />

        <div className="space-y-2">
          <Label>{t('orders.items_label', 'Produits')}</Label>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('orders.table.product', 'Produit')}</TableHead>
                <TableHead className="text-right">{t('orders.table.quantity', 'Qté')}</TableHead>
                <TableHead className="text-right">{t('orders.table.line_total', 'Total')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product_name}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{formatMoney(item.line_total_minor, currency.decimal_places, currency.symbol)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('orders.delivery_address_label', 'Adresse de livraison')}</Label>
            <Input value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('orders.delivery_city_label', 'Ville de livraison')}</Label>
            <Input value={form.delivery_city} onChange={(e) => setForm({ ...form, delivery_city: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('orders.carrier_label', 'Transporteur')}</Label>
            <Input value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('orders.tracking_label', 'Numéro de suivi')}</Label>
            <Input value={form.tracking_number} onChange={(e) => setForm({ ...form, tracking_number: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('orders.notes_label', 'Notes')}</Label>
            <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>
      </div>
    </FormSheet>
  );
}

export function OrderList() {
  const { t } = useTranslation();
  const { data: orders, isLoading } = useOrders();
  const currency = useOrganizationCurrency();
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('orders.table.number', 'N°')}</TableHead>
            <TableHead>{t('orders.table.client', 'Client')}</TableHead>
            <TableHead>{t('orders.table.status', 'Statut')}</TableHead>
            <TableHead className="text-right">{t('orders.table.total', 'Total')}</TableHead>
            <TableHead>{t('orders.table.date', 'Date')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders?.map((order) => (
            <TableRow key={order.id} className="cursor-pointer" onClick={() => setSelectedOrderId(order.id)}>
              <TableCell className="font-medium">{order.order_number}</TableCell>
              <TableCell>{order.client?.name || '—'}</TableCell>
              <TableCell><StatusBadge status={order.status} /></TableCell>
              <TableCell className="text-right">{formatMoney(order.total_minor, currency.decimal_places, currency.symbol)}</TableCell>
              <TableCell>{new Date(order.ordered_at).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
          {orders?.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                {t('orders.no_orders', 'Aucune commande trouvée.')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {selectedOrderId && (
        <OrderDetailSheet
          orderId={selectedOrderId}
          open={!!selectedOrderId}
          onOpenChange={(open) => !open && setSelectedOrderId(null)}
        />
      )}
    </div>
  );
}
