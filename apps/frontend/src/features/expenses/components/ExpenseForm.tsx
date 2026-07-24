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
import { EXPENSE_CATEGORIES, type ExpenseCategory, useCreateExpense } from '@/features/expenses/api/expenses';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { toast } from 'sonner';

export function ExpenseForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ExpenseCategory>('other');
  const [amountMajor, setAmountMajor] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');

  const currency = useOrganizationCurrency();
  const createMutation = useCreateExpense();

  const resetForm = () => {
    setCategory('other');
    setAmountMajor('');
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setDescription('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountMinor = Math.round(parseFloat(amountMajor) * 10 ** currency.decimal_places);
    if (!amountMinor || amountMinor <= 0) {
      toast.error(t('expenses.error_amount_required', 'Veuillez saisir un montant valide'));
      return;
    }

    createMutation.mutate(
      { category, amount_minor: amountMinor, expense_date: expenseDate, description: description || undefined },
      {
        onSuccess: () => {
          toast.success(t('expenses.create_success', 'Dépense enregistrée'));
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
      title={t('expenses.create_title', 'Nouvelle dépense')}
      trigger={<Button>{t('expenses.create_button', 'Nouvelle dépense')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>{t('expenses.category_label', 'Catégorie')}</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {t(`expenses.category.${c}`, c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseAmount">{t('expenses.amount_label', 'Montant')}</Label>
          <Input id="expenseAmount" type="number" step="0.01" min="0" value={amountMajor} onChange={(e) => setAmountMajor(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseDate">{t('expenses.date_label', 'Date')}</Label>
          <Input id="expenseDate" type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseDescription">{t('expenses.description_label', 'Description')}</Label>
          <Input id="expenseDescription" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </div>
    </FormSheet>
  );
}
