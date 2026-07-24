<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture {{ $invoice->invoice_number }}</title>
    <style>
        body { font-family: Helvetica, Arial, sans-serif; font-size: 12px; color: #1a1a1a; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        .meta { color: #777; font-size: 11px; }
        .parties { width: 100%; margin-bottom: 24px; }
        .parties td { vertical-align: top; width: 50%; }
        .parties .label { color: #777; font-size: 10px; text-transform: uppercase; margin-bottom: 4px; }
        table.items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.items th { text-align: left; border-bottom: 2px solid #1a1a1a; padding: 6px; font-size: 10px; text-transform: uppercase; }
        table.items td { border-bottom: 1px solid #e5e5e0; padding: 8px 6px; }
        table.items .text-right { text-align: right; }
        table.totals { width: 100%; margin-top: 10px; }
        table.totals td { padding: 4px 6px; text-align: right; }
        table.totals .grand-total { font-weight: bold; font-size: 14px; border-top: 2px solid #1a1a1a; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h1>{{ $organization->name }}</h1>
        </div>
        <div style="text-align: right;">
            <h1>Facture {{ $invoice->invoice_number }}</h1>
            <div class="meta">Commande {{ $order->order_number }}</div>
            <div class="meta">Émise le {{ $invoice->issued_at->format('d/m/Y') }}</div>
        </div>
    </div>

    <table class="parties">
        <tr>
            <td>
                <div class="label">Client</div>
                <div>{{ $order->client->name }}</div>
                @if ($order->client->address)
                    <div>{{ $order->client->address }}</div>
                @endif
                @if ($order->client->city)
                    <div>{{ $order->client->city }}</div>
                @endif
                @if ($order->client->phone)
                    <div>{{ $order->client->phone }}</div>
                @endif
            </td>
            <td>
                @if ($order->delivery_address || $order->delivery_city)
                    <div class="label">Livraison</div>
                    @if ($order->delivery_address)
                        <div>{{ $order->delivery_address }}</div>
                    @endif
                    @if ($order->delivery_city)
                        <div>{{ $order->delivery_city }}</div>
                    @endif
                @endif
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>Produit</th>
                <th class="text-right">Prix unitaire</th>
                <th class="text-right">Quantité</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->items as $item)
                <tr>
                    <td>{{ $item->product_name }} @if ($item->sku)<br><span class="meta">{{ $item->sku }}</span>@endif</td>
                    <td class="text-right">{{ \App\Services\Catalog\MoneyFormatter::format($item->unit_price_minor, $order->organization->currency) }}</td>
                    <td class="text-right">{{ $item->quantity }}</td>
                    <td class="text-right">{{ \App\Services\Catalog\MoneyFormatter::format($item->line_total_minor, $order->organization->currency) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr>
            <td>Sous-total</td>
            <td style="width: 120px;">{{ \App\Services\Catalog\MoneyFormatter::format($order->subtotal_minor, $order->organization->currency) }}</td>
        </tr>
        <tr>
            <td>Taxe</td>
            <td>{{ \App\Services\Catalog\MoneyFormatter::format($order->tax_minor, $order->organization->currency) }}</td>
        </tr>
        <tr class="grand-total">
            <td>Total</td>
            <td>{{ \App\Services\Catalog\MoneyFormatter::format($order->total_minor, $order->organization->currency) }}</td>
        </tr>
    </table>
</body>
</html>
