import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDuplicateProducts } from '@/features/catalog/api/duplicates';

export function DuplicateProductsList({ onViewProduct }: { onViewProduct: (productId: number) => void }) {
  const { t } = useTranslation();
  const { data: candidates, isLoading } = useDuplicateProducts();

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t(
          'catalog.duplicates.description',
          "Détection automatique basée sur la similarité des noms, de la catégorie et de la marque. Vérifiez chaque paire avant de fusionner ou supprimer manuellement.",
        )}
      </p>
      {candidates?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {t('catalog.duplicates.none_found', 'Aucun doublon potentiel détecté.')}
        </p>
      )}
      <div className="space-y-3">
        {candidates?.map((candidate, i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-between gap-4 p-4">
              <div className="grid flex-1 grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">{candidate.product_a.name}</p>
                  <p className="text-xs text-muted-foreground">{candidate.product_a.sku}</p>
                  <Button variant="link" className="h-auto p-0 text-xs" onClick={() => onViewProduct(candidate.product_a.id)}>
                    {t('catalog.duplicates.view_product', 'Voir la fiche')}
                  </Button>
                </div>
                <div>
                  <p className="text-sm font-medium">{candidate.product_b.name}</p>
                  <p className="text-xs text-muted-foreground">{candidate.product_b.sku}</p>
                  <Button variant="link" className="h-auto p-0 text-xs" onClick={() => onViewProduct(candidate.product_b.id)}>
                    {t('catalog.duplicates.view_product', 'Voir la fiche')}
                  </Button>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100/50 px-2 py-0.5 text-xs font-medium text-amber-700">
                {t('catalog.duplicates.similarity_score', '{{score}}% similaire', { score: candidate.score })}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
