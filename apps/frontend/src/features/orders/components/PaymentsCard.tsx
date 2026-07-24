import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  type Order,
  type PaymentMethod,
  type PaymentStatus,
  PAYMENT_METHODS,
  useCreatePayment,
  useDeletePayment,
} from '@/features/orders/api/orders';
import { formatMoney } from '@/lib/money';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  unpaid: 'bg-red-100 text-red-800',
  partial: 'bg-amber-100 text-amber-800',
  paid: 'bg-green-100 text-green-800',
};

export function PaymentsCard({ order }: { order: Order }) {
  const { t } = useTranslation();
  const currency = useOrganizationCurrency();
  const createMutation = useCreatePayment();
  const deleteMutation = useDeletePayment();

  const [showForm, setShowForm] = useState(false);
  const remaining = Math.max(order.total_minor - order.paid_amount_minor, 0);
  const [amountMajor, setAmountMajor] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');

  const handleAdd = () => {
    const amountMinor = Math.round(parseFloat(amountMajor) * 10 ** currency.decimal_places);
    if (!amountMinor || amountMinor <= 0) {
      toast.error(t('orders.payments.error_amount', 'Veuillez saisir un montant valide'));
      return;
    }

    createMutation.mutate(
      { orderId: order.id, amount_minor: amountMinor, method },
      {
        onSuccess: () => {
          toast.success(t('orders.payments.create_success', 'Paiement enregistré'));
          setAmountMajor('');
          setShowForm(false);
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{t('orders.payments.title', 'Paiements')}</Label>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${PAYMENT_STATUS_STYLES[order.payment_status]}`}>
          {t(`orders.payments.status.${order.payment_status}`, order.payment_status)}
        </span>
      </div>

      <div className="text-sm space-y-1">
        <div className="flex justify-between"><span className="text-muted-foreground">{t('orders.payments.paid', 'Payé')}</span><span>{formatMoney(order.paid_amount_minor, currency.decimal_places, currency.symbol)}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">{t('orders.payments.remaining', 'Restant')}</span><span>{formatMoney(remaining, currency.decimal_places, currency.symbol)}</span></div>
      </div>

      {order.payments && order.payments.length > 0 && (
        <div className="space-y-1">
          {order.payments.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between text-sm border rounded-md px-3 py-2">
              <div>
                <div className="font-medium">{formatMoney(payment.amount_minor, currency.decimal_places, currency.symbol)}</div>
                <div className="text-muted-foreground text-xs">
                  {t(`orders.payments.method.${payment.method}`, payment.method)} — {new Date(payment.paid_at).toLocaleDateString()}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  deleteMutation.mutate(
                    { orderId: order.id, paymentId: payment.id },
                    {
                      onError: (error: any) => toast.error(error.response?.data?.message || t('common.error', 'Erreur')),
                    },
                  );
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {showForm ? (
        <div className="space-y-2 border rounded-md p-3">
          <div className="flex items-center gap-2">
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder={t('orders.payments.amount_placeholder', 'Montant')}
              value={amountMajor}
              onChange={(e) => setAmountMajor(e.target.value)}
            />
            <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {t(`orders.payments.method.${m}`, m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
              {t('common.cancel', 'Annuler')}
            </Button>
            <Button type="button" size="sm" onClick={handleAdd} disabled={createMutation.isPending}>
              {t('common.save', 'Enregistrer')}
            </Button>
          </div>
        </div>
      ) : (
        remaining > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-1" />
            {t('orders.payments.add', 'Enregistrer un paiement')}
          </Button>
        )
      )}
    </div>
  );
}
