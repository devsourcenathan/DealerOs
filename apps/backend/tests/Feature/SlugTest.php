<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;

it('generates a unique slug for organizations', function () {
    $org = Organization::create(['name' => 'Ma Boutique']);

    expect($org->slug)->toBe('ma-boutique');
});

it('scopes product slug uniqueness per organization and disambiguates within it', function () {
    $currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $orgA = Organization::create(['name' => 'Org A', 'currency_id' => $currency->id]);
    $orgB = Organization::create(['name' => 'Org B', 'currency_id' => $currency->id]);
    $categoryA = Category::create(['organization_id' => $orgA->id, 'name' => 'Informatique']);
    $categoryB = Category::create(['organization_id' => $orgB->id, 'name' => 'Informatique']);

    $productA1 = Product::create([
        'organization_id' => $orgA->id, 'category_id' => $categoryA->id,
        'name' => 'Laptop Pro', 'sku' => 'A-1', 'currency_code' => 'EUR', 'attributes' => [],
    ]);
    $productA2 = Product::create([
        'organization_id' => $orgA->id, 'category_id' => $categoryA->id,
        'name' => 'Laptop Pro', 'sku' => 'A-2', 'currency_code' => 'EUR', 'attributes' => [],
    ]);
    $productB1 = Product::create([
        'organization_id' => $orgB->id, 'category_id' => $categoryB->id,
        'name' => 'Laptop Pro', 'sku' => 'B-1', 'currency_code' => 'EUR', 'attributes' => [],
    ]);

    expect($productA1->slug)->toBe('laptop-pro');
    expect($productA2->slug)->toBe('laptop-pro-1');
    // Same slug is fine in a different organization — uniqueness is scoped, not global.
    expect($productB1->slug)->toBe('laptop-pro');
});

it('keeps the slug stable when the product name changes later', function () {
    $currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $org = Organization::create(['name' => 'Org', 'currency_id' => $currency->id]);
    $category = Category::create(['organization_id' => $org->id, 'name' => 'Informatique']);

    $product = Product::create([
        'organization_id' => $org->id, 'category_id' => $category->id,
        'name' => 'Laptop Pro', 'sku' => 'A-1', 'currency_code' => 'EUR', 'attributes' => [],
    ]);

    $product->update(['name' => 'Laptop Pro Max']);

    expect($product->fresh()->slug)->toBe('laptop-pro');
});
