<?php

use App\Models\Organization;
use App\Models\Supplier;
use App\Models\User;

beforeEach(function () {
    $this->organization = Organization::create(['name' => 'Test Org']);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('creates a supplier with contacts', function () {
    $supplier = $this->actingAs($this->user)
        ->postJson('/api/organization/suppliers', ['name' => 'Fournisseur A'])
        ->assertStatus(201)
        ->json();

    $this->actingAs($this->user)
        ->postJson("/api/organization/suppliers/{$supplier['id']}/contacts", [
            'name' => 'Jean Dupont',
            'email' => 'jean@example.com',
            'is_primary' => true,
        ])
        ->assertStatus(201);

    $response = $this->actingAs($this->user)->getJson("/api/organization/suppliers/{$supplier['id']}");

    $response->assertStatus(200)->assertJsonPath('contacts.0.name', 'Jean Dupont');
});

it('scopes suppliers to the organization', function () {
    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $supplier = Supplier::create(['organization_id' => $this->organization->id, 'name' => 'Fournisseur A']);

    $this->actingAs($otherUser)->getJson("/api/organization/suppliers/{$supplier->id}")->assertStatus(403);
});
