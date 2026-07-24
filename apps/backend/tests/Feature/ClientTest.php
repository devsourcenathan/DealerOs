<?php

use App\Models\Client;
use App\Models\Organization;
use App\Models\User;

beforeEach(function () {
    $this->organization = Organization::create(['name' => 'Test Org']);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('creates and lists clients scoped to the organization', function () {
    $this->actingAs($this->user)->postJson('/api/organization/clients', [
        'name' => 'Marc Ateba',
        'phone' => '+237600000000',
    ])->assertStatus(201);

    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);
    $this->actingAs($otherUser)->postJson('/api/organization/clients', ['name' => 'Autre Client']);

    $response = $this->actingAs($this->user)->getJson('/api/organization/clients');

    $response->assertStatus(200);
    $names = collect($response->json())->pluck('name');
    expect($names)->toContain('Marc Ateba');
    expect($names)->not->toContain('Autre Client');
});

it('updates and deletes a client', function () {
    $client = Client::create(['organization_id' => $this->organization->id, 'name' => 'Fatou Diallo']);

    $this->actingAs($this->user)->putJson("/api/organization/clients/{$client->id}", ['name' => 'Fatou D.'])
        ->assertStatus(200)
        ->assertJsonPath('name', 'Fatou D.');

    $this->actingAs($this->user)->deleteJson("/api/organization/clients/{$client->id}")->assertStatus(204);
});
