<?php

namespace App\Services\Catalog;

/**
 * Pure domain logic for product pricing. No Eloquent/Laravel dependency
 * (CODE_QUALITY_STANDARDS.md §3.1.5) so margin math stays testable in isolation
 * and never lives in a controller or the UI (§5.3.3).
 */
class PricingCalculator
{
    public static function profitMinor(int $sellingPriceMinor, int $costMinor): int
    {
        return $sellingPriceMinor - $costMinor;
    }

    public static function marginPct(int $sellingPriceMinor, int $costMinor): ?float
    {
        if ($sellingPriceMinor <= 0) {
            return null;
        }

        return round((self::profitMinor($sellingPriceMinor, $costMinor) / $sellingPriceMinor) * 100, 2);
    }
}
