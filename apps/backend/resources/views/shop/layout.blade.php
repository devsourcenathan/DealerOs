<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $title ?? $organization->name }}</title>
    <meta name="description" content="{{ $description ?? "Boutique en ligne de {$organization->name}" }}">
    <link rel="canonical" href="{{ $canonical ?? url()->current() }}">

    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $title ?? $organization->name }}">
    <meta property="og:description" content="{{ $description ?? "Boutique en ligne de {$organization->name}" }}">
    <meta property="og:url" content="{{ url()->current() }}">
    @isset($ogImage)
        <meta property="og:image" content="{{ $ogImage }}">
    @endisset

    <link rel="alternate" type="application/rss+xml" title="Sitemap" href="{{ route('shop.sitemap', $organization) }}">

    <style>
        :root { color-scheme: light; --brand-color: {{ $organization->primary_color ?? '#5b6f52' }}; }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1a1a1a;
            background: #fafaf9;
        }
        header.shop-header {
            padding: 1.25rem 1.5rem;
            border-bottom: 1px solid #e5e5e0;
            background: #fff;
        }
        header.shop-header a.brand {
            font-size: 1.25rem;
            font-weight: 700;
            text-decoration: none;
            color: var(--brand-color);
            display: flex;
            align-items: center;
            gap: 0.6rem;
        }
        header.shop-header a.brand img.logo {
            height: 32px;
            width: 32px;
            object-fit: contain;
            border-radius: 6px;
        }
        main { max-width: 1100px; margin: 0 auto; padding: 1.5rem; }
        footer { text-align: center; padding: 2rem; color: #8a8a80; font-size: 0.85rem; }
        .products-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 1.25rem;
            margin-top: 1.5rem;
        }
        .product-card {
            display: block;
            background: #fff;
            border: 1px solid #e5e5e0;
            border-radius: 10px;
            overflow: hidden;
            text-decoration: none;
            color: inherit;
            transition: box-shadow 0.15s ease;
        }
        .product-card:hover { box-shadow: 0 4px 14px rgba(0,0,0,0.07); }
        .product-card .photo {
            width: 100%;
            aspect-ratio: 1 / 1;
            object-fit: cover;
            background: #f0efe9;
        }
        .product-card .info { padding: 0.85rem; }
        .product-card .name { font-weight: 600; font-size: 0.95rem; margin: 0 0 0.35rem; }
        .product-card .price { color: var(--brand-color); font-weight: 700; }
        .filters { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1rem; }
        .filters input, .filters select {
            padding: 0.5rem 0.75rem;
            border: 1px solid #d8d8d0;
            border-radius: 8px;
            font-size: 0.9rem;
        }
        .pagination { display: flex; gap: 0.5rem; justify-content: center; margin-top: 2rem; }
        .pagination a, .pagination span {
            padding: 0.4rem 0.75rem;
            border: 1px solid #e5e5e0;
            border-radius: 6px;
            text-decoration: none;
            color: inherit;
            font-size: 0.85rem;
        }
        .empty-state { text-align: center; padding: 3rem 1rem; color: #8a8a80; }
    </style>
</head>
<body>
    <header class="shop-header">
        <a class="brand" href="{{ route('shop.index', $organization) }}">
            @if ($organization->logo_url)
                <img class="logo" src="{{ $organization->logo_url }}" alt="">
            @endif
            {{ $organization->name }}
        </a>
    </header>

    <main>
        @yield('content')
    </main>

    <footer>
        {{ $organization->name }} — {{ date('Y') }}
    </footer>
</body>
</html>
