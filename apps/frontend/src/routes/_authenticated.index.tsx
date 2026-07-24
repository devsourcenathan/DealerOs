import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/features/dashboard/api/dashboard';
import { useCurrencies } from '@/hooks/useCurrencies';
import { useOrganizationSlug } from '@/hooks/useOrganizationCurrency';
import { formatMoney } from '@/lib/money';
import api from '@/lib/api';
import { AppRoutes } from '@/config/routes';

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export const Route = createFileRoute('/_authenticated/')({
  component: Dashboard,
});

function lastNDays(n: number): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function formatDayLabel(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${day}/${month}`;
}

function Dashboard() {
  const { t } = useTranslation();
  const { data, isLoading } = useDashboard();
  const { data: currencies } = useCurrencies();
  const organizationSlug = useOrganizationSlug();

  if (isLoading || !data) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  const currency = currencies?.find((c) => c.code === data.currency_code);
  const decimalPlaces = currency?.decimal_places ?? 2;
  const symbol = currency?.symbol ?? data.currency_code ?? '';

  const evolutionDays = lastNDays(7);
  const countsByDate = new Map(data.price_evolution.map((p) => [p.date, p.count]));
  const maxCount = Math.max(1, ...evolutionDays.map((d) => countsByDate.get(d) ?? 0));

  const maxSupplierCount = Math.max(1, ...data.top_suppliers_by_product_count.map((s) => s.product_count));

  const kpis = [
    {
      label: t('dashboard.kpi.revenue_30d', 'Chiffre d\'affaires (30j)'),
      value: formatMoney(data.revenue_minor_30d, decimalPlaces, symbol),
    },
    {
      label: t('dashboard.kpi.catalog_value', 'Valeur du catalogue'),
      value: formatMoney(data.total_catalog_value_minor, decimalPlaces, symbol),
    },
    {
      label: t('dashboard.kpi.average_margin', 'Marge moyenne'),
      value: data.average_margin_pct != null ? `${data.average_margin_pct}%` : '—',
    },
    {
      label: t('dashboard.kpi.active_products', 'Produits actifs'),
      value: String(data.totals.active_products),
    },
    {
      label: t('dashboard.kpi.suppliers', 'Fournisseurs'),
      value: String(data.totals.suppliers),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('dashboard.title', 'Tableau de bord')}</h2>
          <p className="text-muted-foreground">
            {t('dashboard.description', 'Aperçu de votre catalogue et de vos fournisseurs.')}
          </p>
        </div>
        {organizationSlug && (
          <Button variant="outline" asChild>
            <a href={`${api.defaults.baseURL}/shop/${organizationSlug}`} target="_blank" rel="noopener noreferrer">
              {t('dashboard.view_shop_button', 'Voir ma boutique')}
            </a>
          </Button>
        )}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Évolution des prix */}
        <Card className="md:col-span-4 flex flex-col">
          <CardHeader className="pb-8">
            <CardTitle className="text-lg font-bold">{t('dashboard.price_evolution_title', 'Évolution des prix')}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {t('dashboard.price_evolution_subtitle', 'Nombre de changements de prix — 7 derniers jours')}
            </p>
          </CardHeader>
          <CardContent className="flex-1 flex items-end justify-between gap-2 pt-0 h-[200px] mt-auto">
            {evolutionDays.map((day) => {
              const count = countsByDate.get(day) ?? 0;
              const heightPct = count === 0 ? 4 : Math.max(8, Math.round((count / maxCount) * 100));
              return (
                <div key={day} className="flex flex-col items-center justify-end h-full w-full gap-2">
                  <div
                    className={`w-full max-w-[40px] rounded-t-md transition-all ${count > 0 ? 'bg-primary' : 'bg-primary/20'}`}
                    style={{ height: `${heightPct}%` }}
                    title={`${count}`}
                  />
                  <span className="text-xs text-muted-foreground font-medium">{formatDayLabel(day)}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Fournisseurs */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-bold">{t('dashboard.top_suppliers_title', 'Meilleurs fournisseurs')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {data.top_suppliers_by_product_count.length === 0 && (
              <p className="text-sm text-muted-foreground">{t('dashboard.no_suppliers', 'Aucun fournisseur associé pour le moment.')}</p>
            )}
            {data.top_suppliers_by_product_count.map((s, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.supplier}</span>
                  <span className="text-muted-foreground text-xs">
                    {t('dashboard.product_count', '{{count}} produits', { count: s.product_count })}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${Math.round((s.product_count / maxSupplierCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Commandes récentes */}
        <Card className="md:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold">{t('dashboard.recent_orders_title', 'Commandes récentes')}</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to={AppRoutes.ORDERS}>{t('dashboard.view_all', 'Voir tout')}</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recent_orders.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <p className="text-sm text-muted-foreground">
                  {t('dashboard.no_recent_orders', 'Aucune commande pour le moment.')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.recent_orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{order.order_number}</div>
                      <div className="text-muted-foreground text-xs">{order.client?.name}</div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${ORDER_STATUS_STYLES[order.status] || ''}`}>
                      {t(`orders.status.${order.status}`, order.status)}
                    </span>
                    <div className="font-medium">{formatMoney(order.total_minor, decimalPlaces, symbol)}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Meilleures marges */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-bold">{t('dashboard.top_margin_title', 'Meilleures marges')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {data.top_margin_products.length === 0 && (
              <p className="text-sm text-muted-foreground">{t('dashboard.no_margin_products', 'Aucun produit actif avec une marge calculable.')}</p>
            )}
            {data.top_margin_products.map((p) => (
              <div key={p.id} className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-sm font-medium truncate">{p.name}</span>
                </div>
                <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                  {t('dashboard.margin_value', '{{margin}}% marge', { margin: p.margin_pct })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
