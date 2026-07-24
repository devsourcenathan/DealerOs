<?php

use App\Models\Currency;
use App\Models\Extension;
use App\Models\Organization;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);

    $this->extension = Extension::create([
        'key' => 'ai-content-generator',
        'name' => 'Générateur de contenu IA',
        'category' => 'catalog',
        'is_active' => true,
    ]);
});

it('lists extensions as disabled by default', function () {
    $response = $this->actingAs($this->user)->getJson('/api/organization/extensions');

    $response->assertStatus(200)
        ->assertJsonPath('0.key', 'ai-content-generator')
        ->assertJsonPath('0.enabled', false);
});

it('enables an extension for the acting organization only', function () {
    $otherCurrency = Currency::create(['name' => 'Dollar', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2]);
    $otherOrg = Organization::create(['name' => 'Other Org', 'currency_id' => $otherCurrency->id]);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($this->user)->putJson("/api/organization/extensions/{$this->extension->id}", [
        'enabled' => true,
    ])->assertStatus(200)->assertJsonPath('enabled', true);

    $mine = $this->actingAs($this->user)->getJson('/api/organization/extensions');
    $mine->assertJsonPath('0.enabled', true);

    $theirs = $this->actingAs($otherUser)->getJson('/api/organization/extensions');
    $theirs->assertJsonPath('0.enabled', false);
});

it('excludes globally inactive extensions from the list', function () {
    Extension::create(['key' => 'retired-extension', 'name' => 'Retired', 'is_active' => false]);

    $response = $this->actingAs($this->user)->getJson('/api/organization/extensions');

    $keys = collect($response->json())->pluck('key');
    expect($keys)->not->toContain('retired-extension');
});
