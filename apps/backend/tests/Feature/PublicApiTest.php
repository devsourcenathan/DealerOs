<?php

use App\Models\ApiKey;
use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Ma Boutique', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
    $this->product = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-001',
        'status' => 'active',
        'selling_price_minor' => 150000,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
});

it('generates an api key that can be used exactly once to read the raw value', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/api-keys', ['name' => 'Zapier']);

    $response->assertStatus(201)->assertJsonStructure(['key']);

    $listResponse = $this->actingAs($this->user)->getJson('/api/organization/api-keys');
    $listResponse->assertStatus(200)->assertJsonMissingPath('0.key');
});

it('rejects public API requests without a key', function () {
    $this->getJson("/api/public/v1/{$this->organization->slug}/products")->assertStatus(401);
});

it('rejects public API requests with an invalid key', function () {
    $this->getJson("/api/public/v1/{$this->organization->slug}/products", ['X-Api-Key' => 'not-a-real-key'])
        ->assertStatus(401);
});

it('lists active products for a valid key scoped to the organization', function () {
    ['raw_key' => $rawKey] = ApiKey::generate($this->organization->id, 'Test key');

    $response = $this->getJson("/api/public/v1/{$this->organization->slug}/products", ['X-Api-Key' => $rawKey]);

    $response->assertStatus(200);
    expect(collect($response->json('data'))->pluck('sku'))->toContain('LAP-001');
});

it('rejects a key from another organization trying to read this one', function () {
    $otherOrg = Organization::create(['name' => 'Autre Boutique']);
    ['raw_key' => $rawKey] = ApiKey::generate($otherOrg->id, 'Wrong org key');

    $this->getJson("/api/public/v1/{$this->organization->slug}/products", ['X-Api-Key' => $rawKey])
        ->assertStatus(403);
});

it('shows a single active product by slug via the public API', function () {
    ['raw_key' => $rawKey] = ApiKey::generate($this->organization->id);

    $response = $this->getJson(
        "/api/public/v1/{$this->organization->slug}/products/{$this->product->slug}",
        ['X-Api-Key' => $rawKey]
    );

    $response->assertStatus(200)->assertJsonPath('sku', 'LAP-001');
});
