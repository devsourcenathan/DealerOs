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
    $this->category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
});

function makeDuplicateTestProduct(int $orgId, int $categoryId, string $name, string $sku): Product
{
    return Product::create([
        'organization_id' => $orgId,
        'category_id' => $categoryId,
        'name' => $name,
        'sku' => $sku,
        'currency_code' => 'EUR',
        'attributes' => [],
    ]);
}

it('detects near-identical product names as duplicate candidates', function () {
    makeDuplicateTestProduct($this->organization->id, $this->category->id, 'iPhone 13 Pro', 'IP13P-1');
    makeDuplicateTestProduct($this->organization->id, $this->category->id, 'iPhone 13 pro (256go)', 'IP13P-2');

    $response = $this->actingAs($this->user)->getJson('/api/organization/products/duplicates');

    $response->assertStatus(200);
    expect($response->json())->toHaveCount(1);
    expect($response->json('0.score'))->toBeGreaterThan(75);
});

it('does not flag unrelated products as duplicates', function () {
    makeDuplicateTestProduct($this->organization->id, $this->category->id, 'iPhone 13 Pro', 'IP13P-1');
    makeDuplicateTestProduct($this->organization->id, $this->category->id, 'Refrigerateur 220L', 'FRIDGE-1');

    $response = $this->actingAs($this->user)->getJson('/api/organization/products/duplicates');

    $response->assertStatus(200);
    expect($response->json())->toHaveCount(0);
});
