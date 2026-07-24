@extends('shop.layout', [
    'title' => $product->name . ' — ' . $organization->name,
    'description' => $product->description ? \Illuminate\Support\Str::limit(strip_tags($product->description), 160) : $product->name,
    'ogImage' => $photoUrls->first(),
])

@section('content')
    <p><a href="{{ route('shop.index', $organization) }}">&larr; Retour au catalogue</a></p>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
        <div>
            @if ($photoUrls->isNotEmpty())
                <img src="{{ $photoUrls->first() }}" alt="{{ $product->name }}"
                     style="width: 100%; border-radius: 10px; aspect-ratio: 1/1; object-fit: cover;">
                @if ($photoUrls->count() > 1)
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        @foreach ($photoUrls->skip(1) as $url)
                            <img src="{{ $url }}" alt="{{ $product->name }}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 6px;">
                        @endforeach
                    </div>
                @endif
            @else
                <div style="aspect-ratio: 1/1; background: #f0efe9; border-radius: 10px;"></div>
            @endif
        </div>

        <div>
            <h1 style="margin-top: 0;">{{ $product->name }}</h1>
            @if ($product->brand)
                <p style="color: #8a8a80;">{{ $product->brand }}</p>
            @endif
            @if ($product->category)
                <p style="color: #8a8a80; font-size: 0.85rem;">{{ $product->category->name }}</p>
            @endif
            <p style="font-size: 1.5rem; font-weight: 700; color: #5b6f52;">
                {{ \App\Services\Catalog\MoneyFormatter::format($product->selling_price_minor, $product->currency) }}
            </p>
            <p>
                <a href="{{ route('shop.product-qr', [$organization, $product]) }}" target="_blank" rel="noopener">
                    Voir le QR code
                </a>
            </p>
            @if ($product->description)
                <p>{{ $product->description }}</p>
            @endif

            @if (!empty($product->attributes))
                <table style="width: 100%; border-collapse: collapse; margin-top: 1rem;">
                    @foreach ($product->attributes as $key => $value)
                        <tr>
                            <td style="padding: 0.4rem 0; color: #8a8a80; border-bottom: 1px solid #eee;">{{ $key }}</td>
                            <td style="padding: 0.4rem 0; border-bottom: 1px solid #eee;">{{ $value }}</td>
                        </tr>
                    @endforeach
                </table>
            @endif
        </div>
    </div>
@endsection
