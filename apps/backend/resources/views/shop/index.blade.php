@extends('shop.layout', [
    'title' => $organization->name,
    'description' => "Catalogue en ligne de {$organization->name} — " . $products->total() . ' produits disponibles.',
])

@section('content')
    <h1>{{ $organization->name }}</h1>
    <p><a href="{{ route('shop.catalogue-pdf', $organization) }}">Télécharger le catalogue PDF</a></p>

    <form method="GET" class="filters">
        <input type="search" name="q" value="{{ $query }}" placeholder="Rechercher un produit...">
        @if ($categories->isNotEmpty())
            <select name="category">
                <option value="">Toutes les catégories</option>
                @foreach ($categories as $category)
                    <option value="{{ $category->id }}" @selected($selectedCategory === $category->id)>
                        {{ $category->name }}
                    </option>
                @endforeach
            </select>
        @endif
        <button type="submit">Filtrer</button>
    </form>

    @if ($products->isEmpty())
        <div class="empty-state">Aucun produit disponible pour le moment.</div>
    @else
        <div class="products-grid">
            @foreach ($products as $product)
                <a class="product-card" href="{{ route('shop.product', [$organization, $product]) }}">
                    @if ($product->photo_url)
                        <img class="photo" src="{{ $product->photo_url }}" alt="{{ $product->name }}" loading="lazy">
                    @else
                        <div class="photo"></div>
                    @endif
                    <div class="info">
                        <p class="name">{{ $product->name }}</p>
                        <p class="price">{{ \App\Services\Catalog\MoneyFormatter::format($product->selling_price_minor, $product->currency) }}</p>
                    </div>
                </a>
            @endforeach
        </div>

        <div class="pagination">
            {{ $products->appends(request()->query())->links() }}
        </div>
    @endif
@endsection
