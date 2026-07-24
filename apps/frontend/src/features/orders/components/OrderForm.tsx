import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormSheet } from '@/components/shared/FormSheet';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useClients } from '@/features/clients/api/clients';
import { useProducts } from '@/features/catalog/api/products';
import { useCreateOrder, type OrderItemInput } from '@/features/orders/api/orders';
import { formatMoney } from '@/lib/money';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';

interface DraftLine {
  product_id: string;
  quantity: string;
}

export function OrderForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([{ product_id: '', quantity: '1' }]);

  const { data: clients } = useClients();
  const { data: products } = useProducts();
  const currency = useOrganizationCurrency();
  const createMutation = useCreateOrder();

  const resetForm = () => {
    setClientId('');
    setDeliveryAddress('');
    setDeliveryCity('');
    setNotes('');
    setLines([{ product_id: '', quantity: '1' }]);
  };

  const addLine = () => setLines([...lines, { product_id: '', quantity: '1' }]);
  const removeLine = (index: number) => setLines(lines.filter((_, i) => i !== index));
  const updateLine = (index: number, patch: Partial<DraftLine>) => {
    setLines(lines.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  };

  const total = lines.reduce((sum, line) => {
    const product = products?.find((p) => String(p.id) === line.product_id);
    const qty = parseInt(line.quantity, 10) || 0;
    return sum + (product ? product.selling_price_minor * qty : 0);
  }, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      toast.error(t('orders.error_client_required', 'Veuillez sélectionner un client'));
      return;
    }
    const items: OrderItemInput[] = lines
      .filter((line) => line.product_id && parseInt(line.quantity, 10) > 0)
      .map((line) => ({ product_id: Number(line.product_id), quantity: parseInt(line.quantity, 10) }));

    if (items.length === 0) {
      toast.error(t('orders.error_items_required', 'Veuillez ajouter au moins un produit'));
      return;
    }

    createMutation.mutate(
      {
        client_id: Number(clientId),
        items,
        notes: notes || undefined,
        delivery_address: deliveryAddress || undefined,
        delivery_city: deliveryCity || undefined,
      },
      {
        onSuccess: () => {
          toast.success(t('orders.create_success', 'Commande créée avec succès'));
          setOpen(false);
          resetForm();
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={t('orders.create_title', 'Nouvelle commande')}
      trigger={<Button>{t('orders.create_button', 'Nouvelle commande')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>{t('orders.client_label', 'Client')}</Label>
          <Select value={clientId} onValueChange={setClientId}>
            <SelectTrigger>
              <SelectValue placeholder={t('orders.client_placeholder', 'Sélectionner un client...')} />
            </SelectTrigger>
            <SelectContent>
              {clients?.map((client) => (
                <SelectItem key={client.id} value={String(client.id)}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>{t('orders.items_label', 'Produits')}</Label>
          <div className="space-y-2">
            {lines.map((line, index) => (
              <div key={index} className="flex items-center gap-2">
                <Select value={line.product_id} onValueChange={(v) => updateLine(index, { product_id: v })}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder={t('orders.product_placeholder', 'Produit...')} />
                  </SelectTrigger>
                  <SelectContent>
                    {products?.map((product) => (
                      <SelectItem key={product.id} value={String(product.id)}>
                        {product.name} — {formatMoney(product.selling_price_minor, currency.decimal_places, currency.symbol)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={1}
                  className="w-20"
                  value={line.quantity}
                  onChange={(e) => updateLine(index, { quantity: e.target.value })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeLine(index)}
                  disabled={lines.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addLine}>
            <Plus className="h-4 w-4 mr-1" />
            {t('orders.add_line', 'Ajouter un produit')}
          </Button>
        </div>

        <div className="text-right text-sm font-medium">
          {t('orders.subtotal_label', 'Sous-total')}: {formatMoney(total, currency.decimal_places, currency.symbol)}
        </div>

        <div className="space-y-2">
          <Label>{t('orders.delivery_address_label', 'Adresse de livraison')}</Label>
          <Input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{t('orders.delivery_city_label', 'Ville de livraison')}</Label>
          <Input value={deliveryCity} onChange={(e) => setDeliveryCity(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{t('orders.notes_label', 'Notes')}</Label>
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>
    </FormSheet>
  );
}
