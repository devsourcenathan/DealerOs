<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Catalogue — {{ $organization->name }}</title>
    <style>
        body { font-family: Helvetica, Arial, sans-serif; font-size: 11px; color: #1a1a1a; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p.subtitle { color: #777; margin-top: 0; margin-bottom: 20px; }
        table.catalogue { width: 100%; border-collapse: collapse; }
        table.catalogue td { border-bottom: 1px solid #e5e5e0; padding: 8px 6px; vertical-align: top; }
        td.photo-cell { width: 60px; }
        td.photo-cell img { width: 50px; height: 50px; object-fit: cover; }
        td.name-cell { width: auto; }
        td.name-cell .name { font-weight: bold; font-size: 12px; }
        td.name-cell .meta { color: #777; font-size: 10px; }
        td.price-cell { width: 90px; text-align: right; font-weight: bold; color: #5b6f52; }
    </style>
</head>
<body>
    <h1>{{ $organization->name }}</h1>
    <p class="subtitle">Catalogue produits — {{ $products->count() }} article(s) — généré le {{ now()->format('d/m/Y') }}</p>

    <table class="catalogue">
        @foreach ($products as $product)
            <tr>
                <td class="photo-cell">
                    @if ($product->photo_url)
                        <img src="{{ $product->photo_url }}" alt="">
                    @endif
                </td>
                <td class="name-cell">
                    <div class="name">{{ $product->name }}</div>
                    <div class="meta">
                        {{ $product->sku }}
                        @if ($product->category) — {{ $product->category->name }} @endif
                        @if ($product->brand) — {{ $product->brand }} @endif
                    </div>
                </td>
                <td class="price-cell">
                    {{ \App\Services\Catalog\MoneyFormatter::format($product->selling_price_minor, $product->currency) }}
                </td>
            </tr>
        @endforeach
    </table>
</body>
</html>
