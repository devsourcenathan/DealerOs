<?php

namespace Database\Seeders;

use App\Models\Currency;
use Illuminate\Database\Seeder;

class CurrencySeeder extends Seeder
{
    public function run(): void
    {
        $currencies = [
            ['name' => 'Franc CFA (BCEAO)', 'code' => 'XOF', 'symbol' => 'CFA', 'decimal_places' => 0],
            ['name' => 'Franc CFA (BEAC)', 'code' => 'XAF', 'symbol' => 'FCFA', 'decimal_places' => 0],
            ['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€', 'decimal_places' => 2],
            ['name' => 'Dollar américain', 'code' => 'USD', 'symbol' => '$', 'decimal_places' => 2],
            ['name' => 'Dirham marocain', 'code' => 'MAD', 'symbol' => 'DH', 'decimal_places' => 2],
            ['name' => 'Dinar tunisien', 'code' => 'TND', 'symbol' => 'DT', 'decimal_places' => 3],
        ];

        foreach ($currencies as $currency) {
            Currency::updateOrCreate(['code' => $currency['code']], $currency);
        }
    }
}
