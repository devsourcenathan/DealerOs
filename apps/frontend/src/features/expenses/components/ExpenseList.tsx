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
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDeleteExpense, useExpenses } from '@/features/expenses/api/expenses';
import { formatMoney } from '@/lib/money';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';

export function ExpenseList() {
  const { t } = useTranslation();
  const { data: expenses, isLoading } = useExpenses();
  const currency = useOrganizationCurrency();
  const deleteMutation = useDeleteExpense();

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('expenses.table.date', 'Date')}</TableHead>
          <TableHead>{t('expenses.table.category', 'Catégorie')}</TableHead>
          <TableHead>{t('expenses.table.description', 'Description')}</TableHead>
          <TableHead className="text-right">{t('expenses.table.amount', 'Montant')}</TableHead>
          <TableHead className="text-right">{t('expenses.table.actions', 'Actions')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses?.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>{new Date(expense.expense_date).toLocaleDateString()}</TableCell>
            <TableCell>{t(`expenses.category.${expense.category}`, expense.category)}</TableCell>
            <TableCell>{expense.description || '—'}</TableCell>
            <TableCell className="text-right">{formatMoney(expense.amount_minor, currency.decimal_places, currency.symbol)}</TableCell>
            <TableCell className="text-right">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (confirm(t('expenses.confirm_delete', 'Supprimer cette dépense ?'))) {
                    deleteMutation.mutate(expense.id, {
                      onError: (error: any) => toast.error(error.response?.data?.message || t('common.error', 'Erreur')),
                    });
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
        {expenses?.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              {t('expenses.no_expenses', 'Aucune dépense trouvée.')}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
