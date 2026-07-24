<?php

namespace Database\Seeders;

use App\Models\Currency;
use Illuminate\Database\Seeder;

class CurrencySeeder extends Seeder
{
    public function run(): void
    {
        $currencies = [
            ['name' => 'Franc CFA (BCEAO)', 'code' => 'XOF', 'symbol' => 'CFA'],
            ['name' => 'Franc CFA (BEAC)', 'code' => 'XAF', 'symbol' => 'FCFA'],
            ['name' => 'Euro', 'code' => 'EUR', 'symbol' => '€'],
            ['name' => 'Dollar américain', 'code' => 'USD', 'symbol' => '$'],
            ['name' => 'Dirham marocain', 'code' => 'MAD', 'symbol' => 'DH'],
            ['name' => 'Dinar tunisien', 'code' => 'TND', 'symbol' => 'DT'],
        ];

        foreach ($currencies as $currency) {
            Currency::updateOrCreate(['code' => $currency['code']], $currency);
        }
    }
}
