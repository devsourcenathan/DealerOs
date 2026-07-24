<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
});

it('computes catalog aggregates from known fixtures', function () {
    // margin 50%: (10000 - 5000) / 10000
    Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Produit A',
        'sku' => 'A-1',
        'status' => 'active',
        'selling_price_minor' => 10000,
        'cost_minor' => 5000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);

    // margin 20%: (10000 - 8000) / 10000
    Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Produit B',
        'sku' => 'B-1',
        'status' => 'active',
        'selling_price_minor' => 10000,
        'cost_minor' => 8000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);

    // draft products must not count toward active totals/value
    Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Produit C (brouillon)',
        'sku' => 'C-1',
        'status' => 'draft',
        'selling_price_minor' => 999999,
        'cost_minor' => 1,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);

    Supplier::create(['organization_id' => $this->organization->id, 'name' => 'Fournisseur A']);

    $response = $this->actingAs($this->user)->getJson('/api/organization/dashboard');

    $response->assertStatus(200);
    $data = $response->json();

    expect($data['totals']['products'])->toBe(3);
    expect($data['totals']['active_products'])->toBe(2);
    expect($data['totals']['categories'])->toBe(1);
    expect($data['totals']['suppliers'])->toBe(1);
    expect($data['total_catalog_value_minor'])->toBe(20000);
    expect($data['average_margin_pct'])->toBe(35);
    expect($data['top_margin_products'][0]['name'])->toBe('Produit A');
    expect($data['currency_code'])->toBe('EUR');
});
