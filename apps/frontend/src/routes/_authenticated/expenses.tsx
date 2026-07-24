import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ExpenseList } from '@/features/expenses/components/ExpenseList';
import { ExpenseForm } from '@/features/expenses/components/ExpenseForm';

export const Route = createFileRoute('/_authenticated/expenses')({
  component: ExpensesPage,
});

function ExpensesPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('expenses.page_title', 'Dépenses')}</h2>
          <p className="text-muted-foreground">
            {t('expenses.page_description', 'Suivez les dépenses de votre organisation.')}
          </p>
        </div>
        <ExpenseForm />
      </div>

      <ExpenseList />
    </div>
  );
}
