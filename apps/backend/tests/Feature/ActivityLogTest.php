<?php

use App\Models\Category;
use App\Models\Organization;
use App\Models\User;

beforeEach(function () {
    $this->organization = Organization::create(['name' => 'Test Org']);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('tags every logged activity with the causer organization_id', function () {
    $this->actingAs($this->user)->postJson('/api/organization/categories', ['name' => 'Informatique']);

    $activity = \Spatie\Activitylog\Models\Activity::where('subject_type', Category::class)->latest('id')->first();

    expect($activity)->not->toBeNull();
    expect($activity->organization_id)->toBe($this->organization->id);
});

it('only returns activity logs scoped to the requesting organization', function () {
    $otherOrg = Organization::create(['name' => 'Other Org']);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);

    $this->actingAs($this->user)->postJson('/api/organization/categories', ['name' => 'Informatique']);
    $this->actingAs($otherUser)->postJson('/api/organization/categories', ['name' => 'Téléphones']);

    $response = $this->actingAs($this->user)->getJson('/api/organization/activity-logs');

    $response->assertStatus(200);
    $names = collect($response->json('data'))->pluck('properties.attributes.name')->all();

    expect($names)->toContain('Informatique');
    expect($names)->not->toContain('Téléphones');
});
