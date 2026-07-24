import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { OrderList } from '@/features/orders/components/OrderList';
import { OrderForm } from '@/features/orders/components/OrderForm';

export const Route = createFileRoute('/_authenticated/orders')({
  component: OrdersPage,
});

function OrdersPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('orders.page_title', 'Commandes')}</h2>
          <p className="text-muted-foreground">
            {t('orders.page_description', 'Suivez le cycle de vie de vos commandes.')}
          </p>
        </div>
        <OrderForm />
      </div>

      <OrderList />
    </div>
  );
}
