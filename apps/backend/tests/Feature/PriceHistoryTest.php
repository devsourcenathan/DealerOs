<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);

    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
    $this->product = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-001',
        'selling_price_minor' => 100000,
        'cost_minor' => 60000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
});

it('records two chronological price changes with reasons', function () {
    $this->actingAs($this->user)->putJson("/api/organization/products/{$this->product->id}", [
        'selling_price_minor' => 110000,
        'reason' => 'Premiere hausse',
    ])->assertStatus(200);

    $this->actingAs($this->user)->putJson("/api/organization/products/{$this->product->id}", [
        'selling_price_minor' => 120000,
        'reason' => 'Deuxieme hausse',
    ])->assertStatus(200);

    $response = $this->actingAs($this->user)->getJson("/api/organization/products/{$this->product->id}/price-history");

    $response->assertStatus(200);
    $entries = $response->json();

    expect($entries)->toHaveCount(2);
    expect($entries[0]['reason'])->toBe('Premiere hausse');
    expect($entries[0]['changes']['selling_price_minor']['old'])->toBe(100000);
    expect($entries[0]['changes']['selling_price_minor']['new'])->toBe(110000);
    expect($entries[1]['reason'])->toBe('Deuxieme hausse');
});

it('rejects price history access from another organization', function () {
    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($otherUser)->getJson("/api/organization/products/{$this->product->id}/price-history")->assertStatus(403);
});
