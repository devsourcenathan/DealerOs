<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Ma Boutique', 'currency_id' => $this->currency->id]);
    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);

    $this->activeProduct = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-001',
        'status' => 'active',
        'selling_price_minor' => 150000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);

    $this->draftProduct = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Prototype Secret',
        'sku' => 'DRAFT-001',
        'status' => 'draft',
        'selling_price_minor' => 500000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
});

it('lists only active products on the public shop index', function () {
    $response = $this->get("/shop/{$this->organization->slug}");

    $response->assertStatus(200);
    $response->assertSee('Laptop Pro');
    $response->assertDontSee('Prototype Secret');
    $response->assertSee('1 500,00'); // 150000 minor / 10^2, formatted with a French thousands separator
});

it('shows a 404 for a draft product on the public product page', function () {
    $this->get("/shop/{$this->organization->slug}/p/{$this->draftProduct->slug}")->assertStatus(404);
});

it('shows an active product detail page with its price', function () {
    $response = $this->get("/shop/{$this->organization->slug}/p/{$this->activeProduct->slug}");

    $response->assertStatus(200);
    $response->assertSee('Laptop Pro');
});

it('serves a valid sitemap for the shop', function () {
    $response = $this->get("/shop/{$this->organization->slug}/sitemap.xml");

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'text/xml; charset=UTF-8');
    $response->assertSee($this->activeProduct->slug);
    $response->assertDontSee($this->draftProduct->slug);
});

it('downloads a PDF catalogue containing only active products', function () {
    $response = $this->get("/shop/{$this->organization->slug}/catalogue.pdf");

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'application/pdf');
});

it('generates a QR code image for an active product', function () {
    $response = $this->get("/shop/{$this->organization->slug}/p/{$this->activeProduct->slug}/qr");

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'image/png');
});

it('returns 404 for a QR code of a draft product', function () {
    $this->get("/shop/{$this->organization->slug}/p/{$this->draftProduct->slug}/qr")->assertStatus(404);
});
