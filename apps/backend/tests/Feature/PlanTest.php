<?php

use App\Models\Currency;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);

    // Controller's authorizeSuperAdmin() falls back to hardcoded ids 1/2 for dev convenience —
    // create three users so the third one genuinely exercises the 403 path.
    $this->admin = User::factory()->create(['organization_id' => $this->organization->id]);
    User::factory()->create(['organization_id' => $this->organization->id]);
    $this->regularUser = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('allows a super-admin to create and list plans', function () {
    $response = $this->actingAs($this->admin)->postJson('/api/admin/plans', [
        'name' => 'Starter',
        'price_minor' => 1000000,
        'currency_code' => 'EUR',
        'billing_period' => 'monthly',
        'max_products' => 100,
        'max_users' => 2,
    ]);

    $response->assertStatus(201)->assertJsonPath('name', 'Starter');

    $this->actingAs($this->admin)->getJson('/api/admin/plans')->assertStatus(200);
});

it('rejects plan creation from a non-super-admin', function () {
    $this->actingAs($this->regularUser)->postJson('/api/admin/plans', [
        'name' => 'Starter',
        'price_minor' => 1000000,
        'currency_code' => 'EUR',
        'billing_period' => 'monthly',
    ])->assertStatus(403);
});

it('assigns a plan to an organization and records a subscription payment', function () {
    $plan = Plan::create([
        'name' => 'Pro',
        'price_minor' => 2500000,
        'currency_code' => 'EUR',
        'billing_period' => 'monthly',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->putJson("/api/admin/subscriptions/{$this->organization->id}", [
        'plan_id' => $plan->id,
        'status' => 'active',
    ]);

    $response->assertStatus(200)->assertJsonPath('status', 'active')->assertJsonPath('plan.name', 'Pro');
    $subscriptionId = $response->json('id');

    $this->actingAs($this->admin)->postJson("/api/admin/subscriptions/{$subscriptionId}/payments", [
        'amount_minor' => 2500000,
        'method' => 'bank_transfer',
    ])->assertStatus(201);

    $orgResponse = $this->actingAs($this->regularUser)->getJson('/api/organization/subscription');
    $orgResponse->assertStatus(200)
        ->assertJsonPath('subscription.plan.name', 'Pro')
        ->assertJsonPath('subscription.status', 'active');
});

it('returns no subscription when the organization has none yet', function () {
    $response = $this->actingAs($this->regularUser)->getJson('/api/organization/subscription');

    $response->assertStatus(200)->assertJsonPath('subscription', null);
});
