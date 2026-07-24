<?php

namespace App\Services\Catalog;

use App\Models\Currency;

/**
 * Mirrors apps/frontend/src/lib/money.ts: money is stored as an integer in the
 * currency's minor unit, and the conversion factor depends on the currency
 * (XOF has 0 decimal places, EUR has 2, TND has 3) — never assume /100.
 */
class MoneyFormatter
{
    public static function format(int $minorAmount, ?Currency $currency): string
    {
        $decimalPlaces = $currency?->decimal_places ?? 2;
        $major = $minorAmount / (10 ** $decimalPlaces);

        // French formatting (app default locale): space as thousands separator, comma as decimal.
        return number_format($major, $decimalPlaces, ',', ' ').' '.($currency?->symbol ?? $currency?->code ?? '');
    }
}
