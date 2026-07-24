<?php

namespace Database\Seeders;

use App\Models\Currency;
use App\Models\Plan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $currencyCode = Currency::where('code', 'XAF')->exists() ? 'XAF' : Currency::orderBy('code')->value('code');

        if (!$currencyCode) {
            return;
        }

        $plans = [
            [
                'name' => 'Starter',
                'price_minor' => 1000000,
                'billing_period' => 'monthly',
                'max_products' => 100,
                'max_users' => 2,
                'features' => ['catalog', 'suppliers', 'orders'],
                'sort_order' => 1,
            ],
            [
                'name' => 'Pro',
                'price_minor' => 2500000,
                'billing_period' => 'monthly',
                'max_products' => 1000,
                'max_users' => 10,
                'features' => ['catalog', 'suppliers', 'orders', 'ai_suggestions', 'social_publishing'],
                'sort_order' => 2,
            ],
            [
                'name' => 'Business',
                'price_minor' => 5000000,
                'billing_period' => 'monthly',
                'max_products' => null,
                'max_users' => null,
                'features' => ['catalog', 'suppliers', 'orders', 'ai_suggestions', 'social_publishing', 'public_api'],
                'sort_order' => 3,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate(
                ['slug' => Str::slug($plan['name'])],
                array_merge($plan, ['currency_code' => $currencyCode, 'is_active' => true])
            );
        }
    }
}
