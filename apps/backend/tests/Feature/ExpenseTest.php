<?php

use App\Models\Currency;
use App\Models\Expense;
use App\Models\Organization;
use App\Models\User;

beforeEach(function () {
    $this->currency = Currency::create(['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2]);
    $this->organization = Organization::create(['name' => 'Test Org', 'currency_id' => $this->currency->id]);
    $this->user = User::factory()->create(['organization_id' => $this->organization->id]);
});

it('creates and lists expenses scoped to the organization', function () {
    $this->actingAs($this->user)->postJson('/api/organization/expenses', [
        'category' => 'rent',
        'amount_minor' => 50000,
        'expense_date' => '2026-07-01',
    ])->assertStatus(201)->assertJsonPath('currency_code', 'EUR');

    $otherCurrency = Currency::create(['name' => 'Dollar', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2]);
    $otherOrg = Organization::create(['name' => 'Other Org', 'currency_id' => $otherCurrency->id]);
    $otherUser = User::factory()->create(['organization_id' => $otherOrg->id]);
    $this->actingAs($otherUser)->postJson('/api/organization/expenses', [
        'category' => 'other',
        'amount_minor' => 1000,
        'expense_date' => '2026-07-01',
    ]);

    $response = $this->actingAs($this->user)->getJson('/api/organization/expenses');
    $response->assertStatus(200);
    expect($response->json())->toHaveCount(1);
});

it('updates and deletes an expense', function () {
    $expense = Expense::create([
        'organization_id' => $this->organization->id,
        'category' => 'supplies',
        'amount_minor' => 20000,
        'currency_code' => 'EUR',
        'expense_date' => '2026-07-01',
    ]);

    $this->actingAs($this->user)->putJson("/api/organization/expenses/{$expense->id}", ['amount_minor' => 25000])
        ->assertStatus(200)
        ->assertJsonPath('amount_minor', 25000);

    $this->actingAs($this->user)->deleteJson("/api/organization/expenses/{$expense->id}")->assertStatus(204);
});

it('rejects an invalid category', function () {
    $this->actingAs($this->user)->postJson('/api/organization/expenses', [
        'category' => 'not-a-real-category',
        'amount_minor' => 1000,
        'expense_date' => '2026-07-01',
    ])->assertStatus(422);
});
