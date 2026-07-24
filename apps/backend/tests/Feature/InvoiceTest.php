<?php

use App\Models\Category;
use App\Models\Client;
use App\Models\Currency;
use App\Models\Invoice;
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

it('generates a PDF invoice on first download and reuses the number on subsequent downloads', function () {
    $response = $this->actingAs($this->user)->get("/organization/orders/{$this->order['id']}/invoice.pdf");

    $response->assertStatus(200);
    $response->assertHeader('content-type', 'application/pdf');

    expect(Invoice::count())->toBe(1);
    $invoiceNumber = Invoice::first()->invoice_number;

    $this->actingAs($this->user)->get("/organization/orders/{$this->order['id']}/invoice.pdf")->assertStatus(200);

    expect(Invoice::count())->toBe(1);
    expect(Invoice::first()->invoice_number)->toBe($invoiceNumber);
});

it('numbers invoices sequentially per organization', function () {
    $order2 = $this->actingAs($this->user)->postJson('/api/organization/orders', [
        'client_id' => $this->client->id,
        'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
    ])->json();

    $this->actingAs($this->user)->get("/organization/orders/{$this->order['id']}/invoice.pdf");
    $this->actingAs($this->user)->get("/organization/orders/{$order2['id']}/invoice.pdf");

    $numbers = Invoice::orderBy('id')->pluck('invoice_number')->all();
    expect($numbers)->toBe(['FAC-00001', 'FAC-00002']);
});

it('rejects downloading an invoice for another organization\'s order', function () {
    $otherCurrency = Currency::create(['name' => 'Dollar', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2]);
    $otherOrg = Organization::create(['name' => 'Other Org', 'currency_id' => $otherCurrency->id]);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($otherUser)->get("/organization/orders/{$this->order['id']}/invoice.pdf")->assertStatus(403);
});
