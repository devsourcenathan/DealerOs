import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { SupplierList } from '@/features/suppliers/components/SupplierList';
import { SupplierForm } from '@/features/suppliers/components/SupplierForm';

export const Route = createFileRoute('/_authenticated/suppliers')({
  component: SuppliersPage,
});

function SuppliersPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('suppliers.page_title', 'Fournisseurs')}</h2>
          <p className="text-muted-foreground">
            {t('suppliers.page_description', 'Gérez vos fournisseurs, leurs contacts et leurs tarifs.')}
          </p>
        </div>
        <SupplierForm />
      </div>

      <SupplierList />
    </div>
  );
}
