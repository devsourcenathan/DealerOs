import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { usePermissions } from '@/hooks/usePermissions';

interface PermissionCheckboxListProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function PermissionCheckboxList({ selected, onChange }: PermissionCheckboxListProps) {
  const { t } = useTranslation();
  const { data: permissions, isLoading } = usePermissions();

  const toggle = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((p) => p !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-2">
      <Label>{t('organization.roles.permissions_label', 'Permissions')}</Label>
      <div className="space-y-2 rounded-md border border-input p-3">
        {permissions?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t('organization.roles.no_permissions', 'Aucune permission disponible.')}
          </p>
        )}
        {permissions?.map((permission) => (
          <label key={permission.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input"
              checked={selected.includes(permission.name)}
              onChange={() => toggle(permission.name)}
            />
            {permission.name}
          </label>
        ))}
      </div>
    </div>
  );
}
