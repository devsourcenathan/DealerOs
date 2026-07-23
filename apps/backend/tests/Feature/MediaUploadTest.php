<?php

use App\Models\User;
use App\Models\Organization;
use App\Models\StorageAccount;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Cache;

beforeEach(function () {
    $this->organization = Organization::create([
        'name' => 'Test Org',
        'slug' => 'test-org',
    ]);
    
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
    
    // Create an active storage account
    $this->account = StorageAccount::create([
        'provider' => 's3',
        'endpoint' => 'http://localhost:9000',
        'region' => 'us-east-1',
        'bucket' => 'test-bucket',
        'prefix' => 'uploads',
        'weight' => 1,
        'quota' => 1000000,
        'status' => 'active',
        'priority' => 10,
        'secret_reference' => 'filesystems.disks.s3', // Uses standard s3 config for test
    ]);
});

it('can generate a presigned url', function () {
    // Mock the S3Adapter to not actually connect to AWS in tests
    $this->mock(\App\Services\Media\S3Adapter::class, function ($mock) {
        $mock->shouldReceive('setAccount')->once()->andReturnSelf();
        $mock->shouldReceive('getPresignedUploadUrl')->once()->andReturn('https://s3.example.com/presigned-url');
    });

    $response = $this->actingAs($this->user)->postJson('/api/v1/organization/media/presign', [
        'filename' => 'test-image.jpg',
        'mime_type' => 'image/jpeg',
        'size' => 1024,
    ]);

    $response->assertStatus(200)
             ->assertJsonStructure(['url', 'key', 'storage_account_id']);
});

it('can handle circuit breaker when all accounts are degraded', function () {
    $this->account->update(['status' => 'degraded']);
    Cache::put("storage_account_cooldown:{$this->account->id}", true, now()->addMinutes(15));

    $response = $this->actingAs($this->user)->postJson('/api/v1/organization/media/presign', [
        'filename' => 'test-image.jpg',
        'mime_type' => 'image/jpeg',
        'size' => 1024,
    ]);

    $response->assertStatus(503);
});

it('can confirm media upload', function () {
    $this->mock(\App\Services\Media\S3Adapter::class, function ($mock) {
        $mock->shouldReceive('setAccount')->once()->andReturnSelf();
        $mock->shouldReceive('headObject')->once()->andReturn([
            'size' => 1024,
            'mime' => 'image/jpeg',
            'etag' => 'checksum123',
        ]);
    });

    $response = $this->actingAs($this->user)->postJson('/api/v1/organization/media/confirm', [
        'key' => 'uuid-1234-test-image.jpg',
        'storage_account_id' => $this->account->id,
        'model_type' => User::class,
        'model_id' => $this->user->id,
        'collection' => 'avatars',
    ]);

    $response->assertStatus(201);
    
    $this->assertDatabaseHas('media', [
        'model_type' => User::class,
        'model_id' => $this->user->id,
        'collection_name' => 'avatars',
        'storage_account_id' => $this->account->id,
        'checksum' => 'checksum123',
    ]);
});
