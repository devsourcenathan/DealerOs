<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductSupplier;
use App\Models\Supplier;
use App\Services\Catalog\PricingCalculator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    protected const PRICE_FIELDS = [
        'purchase_price_minor', 'recommended_price_minor', 'selling_price_minor', 'cost_minor',
    ];

    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;

        $activeProducts = Product::where('organization_id', $organizationId)
            ->where('status', 'active')
            ->get(['id', 'name', 'selling_price_minor', 'cost_minor']);

        $marginPercentages = $activeProducts
            ->filter(fn (Product $product) => $product->selling_price_minor > 0)
            ->map(fn (Product $product) => PricingCalculator::marginPct($product->selling_price_minor, $product->cost_minor))
            ->filter(fn (?float $margin) => $margin !== null);

        $topMarginProducts = $activeProducts
            ->map(function (Product $product) {
                $margin = PricingCalculator::marginPct($product->selling_price_minor, $product->cost_minor);

                return $margin === null ? null : [
                    'id' => $product->id,
                    'name' => $product->name,
                    'margin_pct' => $margin,
                ];
            })
            ->filter()
            ->sortByDesc('margin_pct')
            ->take(5)
            ->values();

        $topSuppliers = ProductSupplier::where('organization_id', $organizationId)
            ->select('supplier_id', DB::raw('count(*) as product_count'))
            ->groupBy('supplier_id')
            ->orderByDesc('product_count')
            ->with('supplier:id,name')
            ->take(5)
            ->get()
            ->map(fn (ProductSupplier $row) => [
                'supplier' => $row->supplier?->name,
                'product_count' => $row->product_count,
            ]);

        $recentOrders = Order::where('organization_id', $organizationId)
            ->with('client:id,name')
            ->latest('ordered_at')
            ->take(5)
            ->get(['id', 'client_id', 'order_number', 'status', 'total_minor', 'currency_code', 'ordered_at']);

        $revenueMinor30d = (int) Payment::whereHas('order', fn ($q) => $q->where('organization_id', $organizationId))
            ->where('paid_at', '>=', now()->subDays(30))
            ->sum('amount_minor');

        return response()->json([
            'totals' => [
                'products' => Product::where('organization_id', $organizationId)->count(),
                'categories' => Category::where('organization_id', $organizationId)->count(),
                'suppliers' => Supplier::where('organization_id', $organizationId)->count(),
                'active_products' => $activeProducts->count(),
            ],
            'currency_code' => $request->user()->organization->currency?->code,
            'total_catalog_value_minor' => $activeProducts->sum('selling_price_minor'),
            'average_margin_pct' => $marginPercentages->isNotEmpty() ? round($marginPercentages->avg(), 1) : null,
            'top_margin_products' => $topMarginProducts,
            'price_evolution' => $this->computePriceEvolution($organizationId),
            'top_suppliers_by_product_count' => $topSuppliers,
            'revenue_minor_30d' => $revenueMinor30d,
            'recent_orders' => $recentOrders,
        ]);
    }

    /**
     * Daily count of price-changing updates over the last 30 days. Computed in
     * PHP (not a DB-specific JSON query) so it behaves the same on SQLite
     * (tests) and Postgres (dev/prod).
     */
    protected function computePriceEvolution(int $organizationId): array
    {
        $since = now()->subDays(30)->startOfDay();

        $activities = Activity::where('organization_id', $organizationId)
            ->where('subject_type', Product::class)
            ->where('event', 'updated')
            ->where('created_at', '>=', $since)
            ->get(['created_at', 'properties']);

        $countsByDay = [];

        foreach ($activities as $activity) {
            $changedAttributes = array_keys($activity->properties->get('attributes', []));
            $touchesPrice = !empty(array_intersect($changedAttributes, self::PRICE_FIELDS));

            if (!$touchesPrice) {
                continue;
            }

            $day = $activity->created_at->format('Y-m-d');
            $countsByDay[$day] = ($countsByDay[$day] ?? 0) + 1;
        }

        ksort($countsByDay);

        return collect($countsByDay)
            ->map(fn (int $count, string $day) => ['date' => $day, 'count' => $count])
            ->values()
            ->all();
    }
}
