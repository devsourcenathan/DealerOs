import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { type PriceHistoryEntry } from '@/features/catalog/api/priceHistory';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { formatMoney } from '@/lib/money';

const FIELD_LABELS: Record<string, string> = {
  purchase_price_minor: "Prix d'achat",
  recommended_price_minor: 'Prix conseillé',
  selling_price_minor: 'Prix de vente',
  cost_minor: 'Coût',
  price_minor: 'Prix fournisseur',
};

interface PriceHistoryTimelineProps {
  entries: PriceHistoryEntry[] | undefined;
  isLoading: boolean;
}

export function PriceHistoryTimeline({ entries, isLoading }: PriceHistoryTimelineProps) {
  const { t } = useTranslation();
  const currency = useOrganizationCurrency();

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{t('catalog.products.price_history_label', 'Historique des prix')}</Label>
      {isLoading && <p className="text-sm text-muted-foreground">{t('common.loading', 'Chargement...')}</p>}
      {!isLoading && (!entries || entries.length === 0) && (
        <p className="text-sm text-muted-foreground">
          {t('catalog.products.no_price_history', "Aucune variation de prix enregistrée pour l'instant.")}
        </p>
      )}
      <div className="space-y-2">
        {entries?.map((entry) => (
          <div key={entry.id} className="rounded-md border border-input px-3 py-2 text-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{entry.causer?.name || t('catalog.products.system_actor', 'Système')}</span>
              <span>{new Date(entry.created_at).toLocaleString()}</span>
            </div>
            <div className="mt-1 space-y-0.5">
              {Object.entries(entry.changes).map(([field, change]) => (
                <div key={field}>
                  <span className="font-medium">{FIELD_LABELS[field] || field}</span> :{' '}
                  <span className="text-muted-foreground line-through">
                    {change.old != null ? formatMoney(change.old, currency.decimal_places, currency.symbol) : '—'}
                  </span>{' '}
                  → <span className="font-medium">{formatMoney(change.new, currency.decimal_places, currency.symbol)}</span>
                </div>
              ))}
            </div>
            {entry.reason && <p className="mt-1 text-xs italic text-muted-foreground">{entry.reason}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
