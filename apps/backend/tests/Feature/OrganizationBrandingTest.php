<?php

use App\Models\Category;
use App\Models\Currency;
use App\Models\Organization;
use App\Models\Product;
use App\Models\StorageAccount;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('updates the primary color', function () {
    $response = $this->actingAs($this->user)->putJson('/api/organization/settings', [
        'primary_color' => '#ff5500',
    ]);

    $response->assertStatus(200)->assertJsonPath('primary_color', '#ff5500');
});

it('rejects an invalid primary color format', function () {
    $this->actingAs($this->user)->putJson('/api/organization/settings', [
        'primary_color' => 'not-a-color',
    ])->assertStatus(422);
});

it('exposes a resolved logo_url once a logo is attached', function () {
    $account = StorageAccount::create([
        'provider' => 's3',
        'endpoint' => 'http://localhost:9000',
        'region' => 'us-east-1',
        'bucket' => 'test-bucket',
        'prefix' => 'uploads',
        'weight' => 1,
        'quota' => 1000000,
        'status' => 'active',
        'priority' => 10,
        'secret_reference' => 'filesystems.disks.s3',
    ]);

    $this->mock(\App\Services\Media\S3Adapter::class, function ($mock) {
        $mock->shouldReceive('setAccount')->andReturnSelf();
        $mock->shouldReceive('headObject')->once()->andReturn(['size' => 1024, 'mime' => 'image/png', 'etag' => 'abc']);
        $mock->shouldReceive('getPresignedReadUrl')->once()->andReturn('https://s3.example.com/logo-presigned');
    });

    $this->actingAs($this->user)->postJson('/api/v1/organization/media/confirm', [
        'key' => 'logo-key.png',
        'storage_account_id' => $account->id,
        'model_type' => Organization::class,
        'model_id' => $this->organization->id,
        'collection' => 'logo',
    ])->assertStatus(201);

    $response = $this->actingAs($this->user)->getJson('/api/organization/settings');

    $response->assertStatus(200)->assertJsonPath('logo_url', 'https://s3.example.com/logo-presigned');
});

it('serves the public shop via the organization subdomain the same as the path route', function () {
    $this->organization->update(['slug' => 'test-org']);
    $category = Category::create(['organization_id' => $this->organization->id, 'name' => 'Informatique']);
    Product::create([
        'organization_id' => $this->organization->id,
        'category_id' => $category->id,
        'name' => 'Produit Sous-domaine',
        'sku' => 'SUB-1',
        'status' => 'active',
        'selling_price_minor' => 5000,
        'cost_minor' => 3000,
        'currency_code' => 'EUR',
    ]);

    $pathResponse = $this->get('/shop/test-org');
    $pathResponse->assertStatus(200)->assertSee('Produit Sous-domaine');

    $subdomainResponse = $this->get('http://test-org.dealeros.local/');
    $subdomainResponse->assertStatus(200)->assertSee('Produit Sous-domaine');
});
