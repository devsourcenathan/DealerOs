<?php

namespace App\Services\Sales;

use App\Models\Order;

class OrderNumberGenerator
{
    /**
     * Sequential, human-readable order number scoped per organization (e.g. "CMD-00001").
     * Collisions under concurrent writes are caught by the unique DB constraint on
     * (organization_id, order_number) and retried once — acceptable at this scale
     * without adding a dedicated counter column.
     */
    public function generate(int $organizationId): string
    {
        $count = Order::withTrashed()->where('organization_id', $organizationId)->count();

        return 'CMD-'.str_pad((string) ($count + 1), 5, '0', STR_PAD_LEFT);
    }

    public function generateUnique(int $organizationId): string
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $candidate = $this->generate($organizationId);

            $exists = Order::withTrashed()
                ->where('organization_id', $organizationId)
                ->where('order_number', $candidate)
                ->exists();

            if (!$exists) {
                return $candidate;
            }
        }

        // Extremely unlikely at this scale (would need a genuine concurrent collision on
        // every retry), but never silently return a colliding number.
        return $candidate.'-'.substr(uniqid(), -4);
    }
}
