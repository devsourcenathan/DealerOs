import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormSheet } from '@/components/shared/FormSheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import {
  type Category,
  useCategories,
  useDeleteCategory,
  useUpdateCategory,
} from '@/features/catalog/api/categories';
import { CategoryAttributeEditor } from '@/features/catalog/components/CategoryAttributeEditor';

function CategoryEditSheet({ category, open, onOpenChange }: { category: Category; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description || '');
  const updateMutation = useUpdateCategory();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('catalog.categories.error_name_required', 'Veuillez renseigner le nom de la catégorie'));
      return;
    }
    updateMutation.mutate(
      { id: category.id, name, description },
      {
        onSuccess: () => {
          toast.success(t('catalog.categories.update_success', 'Catégorie mise à jour'));
          onOpenChange(false);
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
      onOpenChange={onOpenChange}
      title={t('catalog.categories.edit_title', 'Modifier la catégorie')}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="editCategoryName">{t('catalog.categories.name_label', 'Nom')}</Label>
          <Input id="editCategoryName" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="editCategoryDescription">{t('catalog.categories.description_label', 'Description')}</Label>
          <Input id="editCategoryDescription" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </div>
    </FormSheet>
  );
}

function CategoryActions({ category, onEdit }: { category: Category; onEdit: () => void }) {
  const { t } = useTranslation();
  const deleteMutation = useDeleteCategory();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">{t('common.open_menu', 'Ouvrir le menu')}</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>{t('common.rename', 'Renommer')}</DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            if (confirm(t('catalog.categories.confirm_delete', 'Êtes-vous sûr de vouloir supprimer {{name}} ?', { name: category.name }))) {
              deleteMutation.mutate(category.id, {
                onError: (error: any) => {
                  toast.error(error.response?.data?.message || t('common.error', 'Erreur lors de la suppression'));
                },
              });
            }
          }}
          className="text-destructive focus:text-destructive"
        >
          {t('common.delete', 'Supprimer')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CategoryList() {
  const { t } = useTranslation();
  const { data: categories, isLoading } = useCategories();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {categories?.map((category) => (
        <Card key={category.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle>{category.name}</CardTitle>
              {category.description && <CardDescription>{category.description}</CardDescription>}
            </div>
            <CategoryActions category={category} onEdit={() => setEditingCategory(category)} />
          </CardHeader>
          <CardContent>
            <CategoryAttributeEditor category={category} />
          </CardContent>
        </Card>
      ))}
      {categories?.length === 0 && (
        <div className="text-muted-foreground">{t('catalog.categories.no_categories', 'Aucune catégorie trouvée.')}</div>
      )}
      {editingCategory && (
        <CategoryEditSheet
          category={editingCategory}
          open={!!editingCategory}
          onOpenChange={(open) => !open && setEditingCategory(null)}
        />
      )}
    </div>
  );
}
