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

    $this->category = Category::create([
        'organization_id' => $this->organization->id,
        'name' => 'Informatique',
    ]);

    $this->category->categoryAttributes()->create([
        'organization_id' => $this->organization->id,
        'key' => 'ram',
        'label' => 'RAM',
        'type' => 'number',
        'is_required' => true,
    ]);
});

it('creates a product with validated attributes and computes margin', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/products', [
        'name' => 'Laptop Pro',
        'category_id' => $this->category->id,
        'sku' => 'LAP-001',
        'selling_price_minor' => 100000,
        'cost_minor' => 60000,
        'attributes' => ['ram' => 16],
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('sku', 'LAP-001')
        ->assertJsonPath('currency_code', 'EUR')
        ->assertJsonPath('profit_minor', 40000)
        ->assertJsonPath('margin_pct', 40)
        ->assertJsonPath('attributes.ram', 16);
});

it('lists products for the organization without a data envelope', function () {
    Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-LIST',
        'currency_code' => 'EUR',
        'attributes' => ['ram' => 16],
    ]);

    $response = $this->actingAs($this->user)->getJson('/api/organization/products');

    $response->assertStatus(200)->assertJsonPath('0.sku', 'LAP-LIST');
});

it('rejects an attribute key not declared on the category', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/products', [
        'name' => 'Laptop Pro',
        'category_id' => $this->category->id,
        'sku' => 'LAP-002',
        'attributes' => ['ram' => 16, 'unknown_field' => 'x'],
    ]);

    $response->assertStatus(422);
});

it('logs an activity entry with reason when the selling price changes', function () {
    $product = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-003',
        'selling_price_minor' => 100000,
        'cost_minor' => 60000,
        'currency_code' => 'EUR',
        'attributes' => ['ram' => 16],
    ]);

    $this->actingAs($this->user)->putJson("/api/organization/products/{$product->id}", [
        'selling_price_minor' => 120000,
        'reason' => 'Hausse fournisseur',
    ])->assertStatus(200);

    $activity = \Spatie\Activitylog\Models\Activity::where('subject_type', Product::class)
        ->where('subject_id', $product->id)
        ->where('event', 'updated')
        ->latest('id')
        ->first();

    expect($activity)->not->toBeNull();
    expect($activity->properties['reason'])->toBe('Hausse fournisseur');
    expect((int) $activity->properties['attributes']['selling_price_minor'])->toBe(120000);
});
