<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Shop\ShopController;
use App\Http\Controllers\Shop\CataloguePdfController;
use App\Http\Controllers\Shop\ProductQrController;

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

require __DIR__.'/auth.php';
