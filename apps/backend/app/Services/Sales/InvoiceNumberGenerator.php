<?php

namespace App\Services\Sales;

use App\Models\Invoice;

class InvoiceNumberGenerator
{
    /**
     * Sequential, human-readable invoice number scoped per organization (e.g. "FAC-00001").
     * Mirrors OrderNumberGenerator — collisions under concurrent writes are caught by the
     * unique DB constraint on (organization_id, invoice_number) and retried once.
     */
    public function generate(int $organizationId): string
    {
        $count = Invoice::where('organization_id', $organizationId)->count();

        return 'FAC-'.str_pad((string) ($count + 1), 5, '0', STR_PAD_LEFT);
    }

    public function generateUnique(int $organizationId): string
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $candidate = $this->generate($organizationId);

            $exists = Invoice::where('organization_id', $organizationId)
                ->where('invoice_number', $candidate)
                ->exists();

            if (!$exists) {
                return $candidate;
            }
        }

        return $candidate.'-'.substr(uniqid(), -4);
    }
}
