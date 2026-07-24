import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FormSheet } from '@/components/shared/FormSheet';
import { useCreateCategory } from '@/features/catalog/api/categories';
import { toast } from 'sonner';

export function CategoryForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const createMutation = useCreateCategory();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('catalog.categories.error_name_required', 'Veuillez renseigner le nom de la catégorie'));
      return;
    }
    createMutation.mutate(
      { name, description: description || undefined },
      {
        onSuccess: () => {
          toast.success(t('catalog.categories.create_success', 'Catégorie créée avec succès'));
          setOpen(false);
          setName('');
          setDescription('');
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
      title={t('catalog.categories.create_title', 'Créer une catégorie')}
      trigger={<Button>{t('catalog.categories.create_button', 'Créer une catégorie')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="categoryName">{t('catalog.categories.name_label', 'Nom')}</Label>
          <Input
            id="categoryName"
            placeholder={t('catalog.categories.name_placeholder', 'ex: Informatique, Téléphones...')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="categoryDescription">{t('catalog.categories.description_label', 'Description')}</Label>
          <Input
            id="categoryDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>
    </FormSheet>
  );
}
