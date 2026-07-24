import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useReports } from '@/features/reports/api/reports';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { formatMoney } from '@/lib/money';

export const Route = createFileRoute('/_authenticated/reports')({
  component: ReportsPage,
});

function defaultFrom(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().slice(0, 10);
}

function defaultTo(): string {
  return new Date().toISOString().slice(0, 10);
}

function ReportsPage() {
  const { t } = useTranslation();
  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(defaultTo());
  const { data, isLoading } = useReports(from, to);
  const currency = useOrganizationCurrency();

  return (
    <div className="space-y-6 p-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('reports.page_title', 'Rapports')}</h2>
        <p className="text-muted-foreground">
          {t('reports.page_description', "Analysez le chiffre d'affaires, les dépenses et la rentabilité.")}
        </p>
      </div>

      <div className="flex items-end gap-4">
        <div className="space-y-2">
          <Label htmlFor="reportFrom">{t('reports.from_label', 'Du')}</Label>
          <Input id="reportFrom" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reportTo">{t('reports.to_label', 'Au')}</Label>
          <Input id="reportTo" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {isLoading || !data ? (
        <div>{t('common.loading', 'Chargement...')}</div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t('reports.kpi.revenue', "Chiffre d'affaires")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatMoney(data.revenue_minor, currency.decimal_places, currency.symbol)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t('reports.kpi.expenses', 'Dépenses')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatMoney(data.expenses_minor, currency.decimal_places, currency.symbol)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t('reports.kpi.profit', 'Bénéfice')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${data.profit_minor < 0 ? 'text-destructive' : ''}`}>
                  {formatMoney(data.profit_minor, currency.decimal_places, currency.symbol)}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold">{t('reports.orders_by_status_title', 'Commandes par statut')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.keys(data.orders_by_status).length === 0 && (
                  <p className="text-sm text-muted-foreground">{t('reports.no_orders', 'Aucune commande sur cette période.')}</p>
                )}
                {Object.entries(data.orders_by_status).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between text-sm">
                    <span>{t(`orders.status.${status}`, status)}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold">{t('reports.top_clients_title', 'Meilleurs clients')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.top_clients.length === 0 && (
                  <p className="text-sm text-muted-foreground">{t('reports.no_clients', 'Aucun paiement sur cette période.')}</p>
                )}
                {data.top_clients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between text-sm">
                    <span>{client.name}</span>
                    <span className="font-medium">{formatMoney(client.paid_minor, currency.decimal_places, currency.symbol)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
