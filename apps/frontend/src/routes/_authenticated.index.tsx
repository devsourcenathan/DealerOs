import { createFileRoute } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export const Route = createFileRoute('/_authenticated/')({
  component: Dashboard,
});

const kpis = [
  { label: "Chiffre d'affaires", value: '4 280 000 XAF', delta: '+12%', hint: 'vs mois dernier' },
  { label: 'Bénéfices', value: '892 000 XAF', delta: '+8%', hint: 'vs mois dernier' },
  { label: 'Commandes', value: '146', delta: '-4%', hint: 'cette semaine' },
  { label: 'Marge moyenne', value: '21%', delta: '+2 pts', hint: 'sur 30 jours' },
];

const salesDays = [
  { label: 'Lun', height: '62%', primary: false },
  { label: 'Mar', height: '78%', primary: false },
  { label: 'Mer', height: '55%', primary: false },
  { label: 'Jeu', height: '90%', primary: false },
  { label: 'Ven', height: '100%', primary: true },
  { label: 'Sam', height: '70%', primary: false },
  { label: 'Dim', height: '40%', primary: false },
];

const suppliers = [
  { name: 'Sino Import', city: 'Douala', trustPct: '92%' },
  { name: 'Golden Trade Co.', city: 'Yaoundé', trustPct: '85%' },
  { name: 'Abidjan Wholesale', city: 'Abidjan', trustPct: '78%' },
  { name: 'Lomé Distrib', city: 'Lomé', trustPct: '70%' },
];

const orders = [
  { ref: 'A-1042', client: 'Marc Ateba', status: 'En préparation', color: 'text-amber-600 bg-amber-100/50 border-amber-200', items: 3, total: '375 000 XAF', date: '23/07' },
  { ref: 'A-1041', client: 'Fatou Diallo', status: 'Prête', color: 'text-emerald-600 bg-emerald-100/50 border-emerald-200', items: 1, total: '95 000 XAF', date: '23/07' },
  { ref: 'A-1040', client: 'Jean Kouassi', status: 'Livrée', color: 'text-emerald-700 bg-emerald-100 border-emerald-300', items: 5, total: '612 000 XAF', date: '22/07' },
  { ref: 'A-1039', client: 'Aline Ngo', status: 'Confirmée', color: 'text-blue-600 bg-blue-100/50 border-blue-200', items: 2, total: '148 000 XAF', date: '22/07' },
  { ref: 'A-1038', client: 'Paul Mensah', status: 'Annulée', color: 'text-red-600 bg-red-100/50 border-red-200', items: 1, total: '42 000 XAF', date: '21/07' },
  { ref: 'A-1037', client: 'Awa Traoré', status: 'En attente', color: 'text-slate-600 bg-slate-100 border-slate-200', items: 4, total: '298 000 XAF', date: '21/07' },
];

const topProducts = [
  { name: 'iPhone 13 Pro 256Go', cat: 'Téléphonie', initial: 'I', sold: '34 ventes' },
  { name: 'Ordinateur HP EliteBook', cat: 'Informatique', initial: 'O', sold: '21 ventes' },
  { name: 'Robe wax imprimée', cat: 'Vêtement', initial: 'R', sold: '58 ventes' },
  { name: 'Réfrigérateur 220L', cat: 'Électroménager', initial: 'R', sold: '12 ventes' },
];

function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Tableau de bord</h2>
        <p className="text-muted-foreground">
          Aperçu de vos performances et de l'activité.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className={kpi.delta.startsWith('+') ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                  {kpi.delta}
                </span>{' '}
                {kpi.hint}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Ventes Chart */}
        <Card className="md:col-span-4 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-8">
            <CardTitle className="text-lg font-bold">Évolution des ventes</CardTitle>
            <span className="text-sm text-primary cursor-pointer hover:underline">7 derniers jours</span>
          </CardHeader>
          <CardContent className="flex-1 flex items-end justify-between gap-2 pt-0 h-[200px] mt-auto">
            {salesDays.map((day, i) => (
              <div key={i} className="flex flex-col items-center justify-end h-full w-full gap-2">
                <div 
                  className={`w-full max-w-[40px] rounded-t-md transition-all ${day.primary ? 'bg-primary' : 'bg-primary/20'}`}
                  style={{ height: day.height }}
                />
                <span className="text-xs text-muted-foreground font-medium">{day.label}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Fournisseurs */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Meilleurs fournisseurs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {suppliers.map((s, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-muted-foreground text-xs">{s.city}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full bg-primary rounded-full" style={{ width: s.trustPct }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Commandes Récentes */}
        <Card className="md:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold">Commandes récentes</CardTitle>
            <span className="text-sm text-primary cursor-pointer hover:underline">Voir tout</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-medium">Référence</TableHead>
                  <TableHead className="font-medium">Client</TableHead>
                  <TableHead className="font-medium">Statut</TableHead>
                  <TableHead className="font-medium text-right">Articles</TableHead>
                  <TableHead className="font-medium text-right">Montant</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-muted-foreground text-xs">{order.ref}</TableCell>
                    <TableCell className="font-medium">{order.client}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${order.color}`}>
                        {order.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{order.items}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{order.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Produits populaires */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Produits populaires</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {topProducts.map((p, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">
                  {p.initial}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-sm font-medium truncate">{p.name}</span>
                  <span className="text-xs text-muted-foreground">{p.cat}</span>
                </div>
                <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                  {p.sold}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
