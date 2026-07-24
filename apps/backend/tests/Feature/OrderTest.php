<?php

use App\Models\Category;
use App\Models\Client;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
    $this->client = Client::create(['organization_id' => $this->organization->id, 'name' => 'Marc Ateba']);
    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
    $this->product = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $this->category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-001',
        'selling_price_minor' => 100000,
        'cost_minor' => 60000,
        'currency_code' => 'EUR',
    ]);
});

it('creates an order with items and computes totals from live product prices', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [
            ['product_id' => $this->product->id, 'quantity' => 2],
        ],
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('status', 'pending')
        ->assertJsonPath('subtotal_minor', 200000)
        ->assertJsonPath('total_minor', 200000)
        ->assertJsonPath('items.0.unit_price_minor', 100000)
        ->assertJsonPath('items.0.product_name', 'Laptop Pro');
});

it('freezes the unit price on the order item even if the product price changes later', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [
            ['product_id' => $this->product->id, 'quantity' => 1],
        ],
    ]);
    $orderId = $response->json('id');

    $this->product->update(['selling_price_minor' => 500000]);

    $order = $this->actingAs($this->user)->getJson("/api/organization/orders/{$orderId}")->json();

    expect($order['items'][0]['unit_price_minor'])->toBe(100000);
    expect($order['total_minor'])->toBe(100000);
});

it('accepts a valid status transition', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ]);
    $orderId = $response->json('id');

    $this->actingAs($this->user)->patchJson("/api/organization/orders/{$orderId}/status", ['status' => 'confirmed'])
        ->assertStatus(200)
        ->assertJsonPath('status', 'confirmed');
});

it('rejects an invalid status transition explicitly', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ]);
    $orderId = $response->json('id');

    $this->actingAs($this->user)->patchJson("/api/organization/orders/{$orderId}/status", ['status' => 'delivered'])
        ->assertStatus(422);
});

it('sets delivered_at when transitioning to delivered', function () {
    $response = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ]);
    $orderId = $response->json('id');

    foreach (['confirmed', 'preparing', 'shipped', 'delivered'] as $status) {
        $this->actingAs($this->user)->patchJson("/api/organization/orders/{$orderId}/status", ['status' => $status])
            ->assertStatus(200);
    }

    $order = $this->actingAs($this->user)->getJson("/api/organization/orders/{$orderId}")->json();
    expect($order['delivered_at'])->not->toBeNull();
});

it('scopes orders to the organization', function () {
    $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ]);

    $otherCurrency = Currency::create(['name' => 'Dollar', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2]);
    $otherOrg = Organization::create(['name' => 'Other Org', 'currency_id' => $otherCurrency->id]);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $response = $this->actingAs($otherUser)->getJson('/api/organization/orders');

    $response->assertStatus(200);
    expect($response->json())->toHaveCount(0);
});
