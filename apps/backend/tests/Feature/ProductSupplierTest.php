<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\ProductSupplier;
use App\Models\Supplier;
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
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
    $this->supplier = Supplier::create(['organization_id' => $this->organization->id, 'name' => 'Fournisseur A']);
});

it('attaches a product to a supplier with a price', function () {
    $response = $this->actingAs($this->user)->postJson("/api/organization/suppliers/{$this->supplier->id}/products", [
        'product_id' => $this->product->id,
        'price_minor' => 50000,
    ]);

    $response->assertStatus(201)->assertJsonPath('price_minor', 50000);

    $this->assertDatabaseHas('product_supplier', [
        'product_id' => $this->product->id,
        'supplier_id' => $this->supplier->id,
        'price_minor' => 50000,
    ]);
});

it('logs a price change with reason for a supplier tariff', function () {
    $productSupplier = ProductSupplier::create([
        'organization_id' => $this->organization->id,
        'product_id' => $this->product->id,
        'supplier_id' => $this->supplier->id,
        'price_minor' => 50000,
        'currency_code' => 'EUR',
    ]);

    $this->actingAs($this->user)->putJson(
        "/api/organization/suppliers/{$this->supplier->id}/products/{$productSupplier->id}",
        ['price_minor' => 55000, 'reason' => 'Nouvelle négociation']
    )->assertStatus(200);

    $activity = \Spatie\Activitylog\Models\Activity::where('subject_type', ProductSupplier::class)
        ->where('subject_id', $productSupplier->id)
        ->latest('id')
        ->first();

    expect($activity)->not->toBeNull();
    expect($activity->properties['reason'])->toBe('Nouvelle négociation');
});
