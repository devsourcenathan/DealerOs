<?php

use App\Models\Category;
use App\Models\Client;
use App\Models\Currency;
use App\Models\Expense;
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

it('computes revenue, expenses and profit from known fixtures within the period', function () {
    $order = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ])->json();

    // Inside the default 30-day window.
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$order['id']}/payments", [
        'amount_minor' => 100000,
        'method' => 'cash',
        'paid_at' => now()->subDays(5)->toDateTimeString(),
    ]);

    // Outside the window — must not be counted.
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$order['id']}/payments", [
        'amount_minor' => 999999,
        'method' => 'cash',
        'paid_at' => now()->subDays(90)->toDateTimeString(),
    ]);

    Expense::create([
        'organization_id' => $this->organization->id,
        'category' => 'rent',
        'amount_minor' => 30000,
        'currency_code' => 'EUR',
        'expense_date' => now()->subDays(2),
    ]);
    Expense::create([
        'organization_id' => $this->organization->id,
        'category' => 'rent',
        'amount_minor' => 500000,
        'currency_code' => 'EUR',
        'expense_date' => now()->subDays(90),
    ]);

    $response = $this->actingAs($this->user)->getJson('/api/organization/reports');

    $response->assertStatus(200)
        ->assertJsonPath('revenue_minor', 100000)
        ->assertJsonPath('expenses_minor', 30000)
        ->assertJsonPath('profit_minor', 70000);
});

it('ranks top clients by amount paid within the period', function () {
    $otherClient = Client::create(['organization_id' => $this->organization->id, 'name' => 'Fatou Diallo']);

    $order1 = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ])->json();
    $order2 = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $otherClient->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ])->json();

    $this->actingAs($this->user)->postJson("/api/organization/orders/{$order1['id']}/payments", ['amount_minor' => 30000, 'method' => 'cash']);
    $this->actingAs($this->user)->postJson("/api/organization/orders/{$order2['id']}/payments", ['amount_minor' => 90000, 'method' => 'cash']);

    $response = $this->actingAs($this->user)->getJson('/api/organization/reports');

    $response->assertStatus(200);
    expect($response->json('top_clients.0.name'))->toBe('Fatou Diallo');
    expect($response->json('top_clients.0.paid_minor'))->toBe(90000);
});
