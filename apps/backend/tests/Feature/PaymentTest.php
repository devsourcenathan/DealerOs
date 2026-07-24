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

    $this->order = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ])->json();
});

it('is unpaid with no payments', function () {
    $response = $this->actingAs($this->user)->getJson("/api/organization/orders/{$this->order['id']}");

    $response->assertJsonPath('payment_status', 'unpaid')
        ->assertJsonPath('paid_amount_minor', 0);
});

it('is partial after a partial payment', function () {
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$this->order['id']}/payments", [
        'amount_minor' => 40000,
        'method' => 'cash',
    ])->assertStatus(201);

    $response = $this->actingAs($this->user)->getJson("/api/organization/orders/{$this->order['id']}");

    $response->assertJsonPath('payment_status', 'partial')
        ->assertJsonPath('paid_amount_minor', 40000);
});

it('is paid once payments cover the total', function () {
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$this->order['id']}/payments", [
        'amount_minor' => 40000,
        'method' => 'cash',
    ])->assertStatus(201);
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$this->order['id']}/payments", [
        'amount_minor' => 60000,
        'method' => 'mobile_money',
    ])->assertStatus(201);

    $response = $this->actingAs($this->user)->getJson("/api/organization/orders/{$this->order['id']}");

    $response->assertJsonPath('payment_status', 'paid')
        ->assertJsonPath('paid_amount_minor', 100000);
});

it('rejects payments for orders in another organization', function () {
    $otherCurrency = Currency::create(['name' => 'Dollar', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2]);
    $otherOrg = Organization::create(['name' => 'Other Org', 'currency_id' => $otherCurrency->id]);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($otherUser)->postJson("/api/organization/orders/{$this->order['id']}/payments", [
        'amount_minor' => 1000,
        'method' => 'cash',
    ])->assertStatus(403);
});

it('removes a payment', function () {
    $payment = $this->actingAs($this->user)->postJson("/api/organization/orders/{$this->order['id']}/payments", [
        'amount_minor' => 40000,
        'method' => 'cash',
    ])->json();

    $this->actingAs($this->user)->deleteJson("/api/organization/orders/{$this->order['id']}/payments/{$payment['id']}")
        ->assertStatus(204);

    $response = $this->actingAs($this->user)->getJson("/api/organization/orders/{$this->order['id']}");
    $response->assertJsonPath('payment_status', 'unpaid');
});
