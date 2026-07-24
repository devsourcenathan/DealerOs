import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  type Category,
  type CategoryAttributeType,
  useCreateCategoryAttribute,
  useDeleteCategoryAttribute,
} from '@/features/catalog/api/categories';
import { toast } from 'sonner';

const TYPE_LABELS: Record<CategoryAttributeType, string> = {
  text: 'Texte',
  number: 'Nombre',
  boolean: 'Oui/Non',
  select: 'Liste',
};

export function CategoryAttributeEditor({ category }: { category: Category }) {
  const { t } = useTranslation();
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [type, setType] = useState<CategoryAttributeType>('text');
  const [unit, setUnit] = useState('');
  const [options, setOptions] = useState('');

  const createMutation = useCreateCategoryAttribute();
  const deleteMutation = useDeleteCategoryAttribute();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key || !label) {
      toast.error(t('catalog.categories.attribute_error_required', 'Veuillez renseigner la clé et le libellé'));
      return;
    }
    createMutation.mutate(
      {
        categoryId: category.id,
        key,
        label,
        type,
        unit: unit || undefined,
        options: type === 'select' ? options.split(',').map((o) => o.trim()).filter(Boolean) : undefined,
      },
      {
        onSuccess: () => {
          setKey('');
          setLabel('');
          setUnit('');
          setOptions('');
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        {category.category_attributes?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t('catalog.categories.no_attributes', 'Aucun attribut défini pour cette catégorie.')}
          </p>
        )}
        {category.category_attributes?.map((attr) => (
          <div key={attr.id} className="flex items-center justify-between rounded-md border border-input px-3 py-1.5 text-sm">
            <span>
              <span className="font-medium">{attr.label}</span>{' '}
              <span className="text-muted-foreground">
                ({TYPE_LABELS[attr.type]}
                {attr.unit ? ` · ${attr.unit}` : ''}
                {attr.is_required ? ` · ${t('catalog.categories.required', 'requis')}` : ''})
              </span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-destructive"
              onClick={() => deleteMutation.mutate({ categoryId: category.id, attributeId: attr.id })}
            >
              {t('common.delete', 'Supprimer')}
            </Button>
          </div>
        ))}
      </div>

      <form className="flex flex-wrap items-end gap-2 border-t pt-3" onSubmit={handleAdd}>
        <Input
          placeholder={t('catalog.categories.attribute_key_placeholder', 'clé (ex: ram)')}
          className="w-28"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <Input
          placeholder={t('catalog.categories.attribute_label_placeholder', 'libellé (ex: RAM)')}
          className="w-32"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Select value={type} onValueChange={(v) => setType(v as CategoryAttributeType)}>
          <SelectTrigger className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(TYPE_LABELS) as CategoryAttributeType[]).map((t) => (
              <SelectItem key={t} value={t}>
                {TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          placeholder={t('catalog.categories.attribute_unit_placeholder', 'unité')}
          className="w-20"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
        />
        {type === 'select' && (
          <Input
            placeholder={t('catalog.categories.attribute_options_placeholder', 'options séparées par des virgules')}
            className="w-56"
            value={options}
            onChange={(e) => setOptions(e.target.value)}
          />
        )}
        <Button type="submit" size="sm" disabled={createMutation.isPending}>
          {t('catalog.categories.attribute_add_button', 'Ajouter')}
        </Button>
      </form>
    </div>
  );
}
