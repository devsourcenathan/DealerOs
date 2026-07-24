<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Shop\ShopController;
use App\Http\Controllers\Shop\CataloguePdfController;
use App\Http\Controllers\Shop\ProductQrController;
use App\Http\Controllers\Organization\InvoicePdfController;

Route::get('/', function () {
    return ['Laravel' => app()->version()];
});

// Public storefront — server-rendered (Blade), no auth, indexable by search engines.
// Deliberately separate from apps/frontend (the authenticated React SPA has no SEO need).
Route::prefix('shop/{organization:slug}')->name('shop.')->group(function () {
    Route::get('/', [ShopController::class, 'index'])->name('index');
    Route::get('/sitemap.xml', [ShopController::class, 'sitemap'])->name('sitemap');
    Route::get('/catalogue.pdf', CataloguePdfController::class)->name('catalogue-pdf');
    Route::get('/p/{product:slug}', [ShopController::class, 'show'])->name('product');
    Route::get('/p/{product:slug}/qr', ProductQrController::class)->name('product-qr');
});

// Same storefront, reachable via a per-organization subdomain ({slug}.{SHOP_DOMAIN}) for
// branding (Phase 5 "Personnalisation"). Purely additive — distinct route names avoid
// colliding with the path-based "shop.*" routes above, which stay the canonical URLs used
// internally (sitemap, QR codes, PDF catalogue).
Route::domain('{organization:slug}.'.config('app.shop_domain'))->name('shop.sub.')->group(function () {
    Route::get('/', [ShopController::class, 'index'])->name('index');
    Route::get('/sitemap.xml', [ShopController::class, 'sitemap'])->name('sitemap');
    Route::get('/catalogue.pdf', CataloguePdfController::class)->name('catalogue-pdf');
    Route::get('/p/{product:slug}', [ShopController::class, 'show'])->name('product');
    Route::get('/p/{product:slug}/qr', ProductQrController::class)->name('product-qr');
});

// Authenticated document downloads — session-cookie auth (same guard as the SPA login),
// plain <a href> navigation from the React app rather than fetch+blob.
Route::middleware('auth')->prefix('organization')->name('organization.')->group(function () {
    Route::get('orders/{order}/invoice.pdf', InvoicePdfController::class)->name('invoice-pdf');
});

require __DIR__.'/auth.php';
