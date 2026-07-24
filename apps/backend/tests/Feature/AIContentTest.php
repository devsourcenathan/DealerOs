<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\User;

beforeEach(function () {
    $currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
    $category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
    $this->product = Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $category->id,
        'name' => 'Laptop Pro',
        'sku' => 'LAP-001',
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
});

it('returns a clear error when no AI provider is configured', function () {
    $response = $this->actingAs($this->user)->postJson("/api/organization/products/{$this->product->id}/ai-suggestions");

    $response->assertStatus(422)
        ->assertJsonStructure(['message']);
});

it('rejects ai suggestions request for a product from another organization', function () {
    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($otherUser)->postJson("/api/organization/products/{$this->product->id}/ai-suggestions")->assertStatus(403);
});
