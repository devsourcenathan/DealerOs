import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Product } from '@/features/catalog/api/products';
import { toast } from 'sonner';

export function ProductPhotoUploader({ product }: { product: Product }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { uploadFile, isUploading } = useMediaUpload();

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadFile({
        file,
        modelType: 'App\\Models\\Product',
        modelId: product.id,
        collection: 'photos',
      });
      toast.success(t('catalog.products.photo_upload_success', 'Photo ajoutée'));
      queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] });
    } catch {
      toast.error(t('catalog.products.photo_upload_error', "Échec de l'envoi de la photo"));
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <Label>{t('catalog.products.photos_label', 'Photos')}</Label>
      {product.media.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {product.media.map((media) =>
            media.url ? (
              <img
                key={media.id}
                src={media.url}
                alt={media.name}
                className="h-16 w-16 rounded-md border border-input object-cover"
              />
            ) : (
              <div
                key={media.id}
                className="flex h-16 w-16 items-center justify-center rounded-md border border-input text-[10px] text-muted-foreground"
              >
                {media.name}
              </div>
            ),
          )}
        </div>
      )}
      <Input type="file" accept="image/*" onChange={handleChange} disabled={isUploading} />
      {isUploading && <p className="text-sm text-muted-foreground">{t('common.uploading', 'Envoi en cours...')}</p>}
    </div>
  );
}
