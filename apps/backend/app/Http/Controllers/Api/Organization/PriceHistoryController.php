<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductSupplier;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Spatie\Activitylog\Models\Activity;

class PriceHistoryController extends Controller
{
    protected const PRODUCT_PRICE_FIELDS = [
        'purchase_price_minor', 'recommended_price_minor', 'selling_price_minor', 'cost_minor',
    ];

    protected const TARIFF_PRICE_FIELDS = ['price_minor'];

    public function product(Request $request, Product $product)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json(
            $this->formatEntries($this->fetch(Product::class, $product->id), self::PRODUCT_PRICE_FIELDS)
        );
    }

    public function supplierProduct(Request $request, Supplier $supplier, ProductSupplier $productSupplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id || $productSupplier->supplier_id !== $supplier->id) {
            abort(403);
        }

        return response()->json(
            $this->formatEntries($this->fetch(ProductSupplier::class, $productSupplier->id), self::TARIFF_PRICE_FIELDS)
        );
    }

    protected function fetch(string $subjectType, int $subjectId)
    {
        // Only "updated" events represent an actual price variation — the "created" event's
        // initial values are a starting point, not a change to diff against.
        return Activity::with('causer')
            ->where('subject_type', $subjectType)
            ->where('subject_id', $subjectId)
            ->where('event', 'updated')
            ->oldest('id')
            ->get();
    }

    protected function formatEntries($activities, array $priceFields): array
    {
        $entries = [];

        foreach ($activities as $activity) {
            $new = $activity->properties->get('attributes', []);
            $old = $activity->properties->get('old', []);

            $changes = [];
            foreach ($priceFields as $field) {
                if (array_key_exists($field, $new) && (!array_key_exists($field, $old) || $old[$field] !== $new[$field])) {
                    $changes[$field] = [
                        'old' => $old[$field] ?? null,
                        'new' => $new[$field],
                    ];
                }
            }

            if (empty($changes)) {
                continue;
            }

            $entries[] = [
                'id' => $activity->id,
                'event' => $activity->event,
                'causer' => $activity->causer ? ['id' => $activity->causer->id, 'name' => $activity->causer->name] : null,
                'reason' => $activity->properties->get('reason'),
                'changes' => $changes,
                'created_at' => $activity->created_at,
            ];
        }

        return $entries;
    }
}
