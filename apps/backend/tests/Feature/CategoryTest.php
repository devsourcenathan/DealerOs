<?php

use App\Models\Organization;
use App\Models\User;

beforeEach(function () {
    $this->organization = Organization::create(['name' => 'Test Org']);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('can create a category with dynamic attributes', function () {
    $category = $this->actingAs($this->user)
        ->postJson('/api/organization/categories', ['name' => 'Informatique'])
        ->assertStatus(201)
        ->json();

    $this->actingAs($this->user)
        ->postJson("/api/organization/categories/{$category['id']}/attributes", [
            'key' => 'ram',
            'label' => 'RAM',
            'type' => 'number',
            'unit' => 'Go',
            'is_required' => true,
        ])
        ->assertStatus(201);

    $response = $this->actingAs($this->user)->getJson('/api/organization/categories');

    $response->assertStatus(200)
        ->assertJsonCount(1)
        ->assertJsonPath('0.category_attributes.0.key', 'ram');
});

it('scopes categories to the organization', function () {
    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($this->user)->postJson('/api/organization/categories', ['name' => 'Téléphones']);

    $response = $this->actingAs($otherUser)->getJson('/api/organization/categories');

    $response->assertStatus(200)->assertJsonCount(0);
});
