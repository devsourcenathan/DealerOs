import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useGenerateAIContent } from '@/features/catalog/api/aiContent';
import { toast } from 'sonner';

interface AIContentGeneratorProps {
  productId: number;
  onApplyTitle: (title: string) => void;
  onApplyDescription: (description: string) => void;
}

export function AIContentGenerator({ productId, onApplyTitle, onApplyDescription }: AIContentGeneratorProps) {
  const { t } = useTranslation();
  const generateMutation = useGenerateAIContent();

  const handleGenerate = () => {
    generateMutation.mutate(productId, {
      onError: (error: any) => {
        if (error.response?.status === 422) {
          toast.error(
            error.response?.data?.message ||
              t('catalog.products.ai_not_configured', "Aucun fournisseur IA n'est configuré."),
          );
          return;
        }
        toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
      },
    });
  };

  const suggestions = generateMutation.data;

  return (
    <div className="space-y-3 rounded-md border border-input p-3">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-semibold">{t('catalog.products.ai_label', 'Assistant IA')}</Label>
          <p className="text-xs text-muted-foreground">
            {t(
              'catalog.products.ai_description',
              'Génère une proposition de titre, description et hashtags — rien n\'est appliqué automatiquement.',
            )}
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleGenerate} disabled={generateMutation.isPending}>
          {generateMutation.isPending
            ? t('catalog.products.ai_generating', 'Génération...')
            : t('catalog.products.ai_generate_button', "Générer avec l'IA")}
        </Button>
      </div>

      {suggestions && (
        <div className="space-y-2 border-t pt-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-medium">{t('catalog.products.ai_suggested_title', 'Titre suggéré')}</span>
              <p className="text-muted-foreground">{suggestions.title}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => onApplyTitle(suggestions.title)}>
              {t('catalog.products.ai_use_button', 'Utiliser')}
            </Button>
          </div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-medium">{t('catalog.products.ai_suggested_description', 'Description suggérée')}</span>
              <p className="text-muted-foreground">{suggestions.description}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => onApplyDescription(suggestions.description)}>
              {t('catalog.products.ai_use_button', 'Utiliser')}
            </Button>
          </div>
          <div>
            <span className="font-medium">{t('catalog.products.ai_suggested_hashtags', 'Hashtags suggérés')}</span>
            <p className="text-muted-foreground">{suggestions.hashtags.join(' ')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
