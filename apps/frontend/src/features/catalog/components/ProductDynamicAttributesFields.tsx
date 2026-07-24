import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Category } from '@/features/catalog/api/categories';

interface ProductDynamicAttributesFieldsProps {
  category: Category | undefined;
  values: Record<string, string | number | boolean | null>;
  onChange: (values: Record<string, string | number | boolean | null>) => void;
}

export function ProductDynamicAttributesFields({ category, values, onChange }: ProductDynamicAttributesFieldsProps) {
  const { t } = useTranslation();

  if (!category || category.category_attributes.length === 0) {
    return null;
  }

  const setValue = (key: string, value: string | number | boolean | null) => {
    onChange({ ...values, [key]: value });
  };

  return (
    <div className="space-y-3">
      <Label>{t('catalog.products.attributes_label', 'Attributs')}</Label>
      <div className="grid grid-cols-2 gap-3">
        {category.category_attributes.map((attr) => (
          <div key={attr.id} className="space-y-1">
            <Label htmlFor={`attr-${attr.key}`} className="text-xs text-muted-foreground">
              {attr.label}
              {attr.unit ? ` (${attr.unit})` : ''}
              {attr.is_required ? ' *' : ''}
            </Label>
            {attr.type === 'boolean' ? (
              <Select
                value={values[attr.key] === true ? '1' : values[attr.key] === false ? '0' : ''}
                onValueChange={(v) => setValue(attr.key, v === '1')}
              >
                <SelectTrigger id={`attr-${attr.key}`}>
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">{t('common.yes', 'Oui')}</SelectItem>
                  <SelectItem value="0">{t('common.no', 'Non')}</SelectItem>
                </SelectContent>
              </Select>
            ) : attr.type === 'select' ? (
              <Select value={(values[attr.key] as string) || ''} onValueChange={(v) => setValue(attr.key, v)}>
                <SelectTrigger id={`attr-${attr.key}`}>
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {(attr.options || []).map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={`attr-${attr.key}`}
                type={attr.type === 'number' ? 'number' : 'text'}
                value={(values[attr.key] as string | number) ?? ''}
                onChange={(e) =>
                  setValue(attr.key, attr.type === 'number' ? e.target.valueAsNumber || 0 : e.target.value)
                }
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
