<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\Catalog\DuplicateDetector;
use Illuminate\Http\Request;

class DuplicateController extends Controller
{
    /**
     * Cap on how many products are pairwise-compared per request. Detection is
     * O(n^2); this keeps worst case at ~45k comparisons of cheap string ops,
     * plenty for the personal-use / small-catalog scale of the current phase.
     */
    protected const MAX_PRODUCTS_SCANNED = 300;

    public function __construct(protected DuplicateDetector $detector)
    {
    }

    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;

        $products = Product::where('organization_id', $organizationId)
            ->whereIn('status', ['draft', 'active'])
            ->latest('id')
            ->limit(self::MAX_PRODUCTS_SCANNED)
            ->get(['id', 'name', 'brand', 'sku', 'category_id']);

        $candidates = $this->detector->findCandidates($products);

        return response()->json(array_map(function (array $candidate) {
            return [
                'score' => round($candidate['score'], 1),
                'product_a' => [
                    'id' => $candidate['product_a']->id,
                    'name' => $candidate['product_a']->name,
                    'sku' => $candidate['product_a']->sku,
                ],
                'product_b' => [
                    'id' => $candidate['product_b']->id,
                    'name' => $candidate['product_b']->name,
                    'sku' => $candidate['product_b']->sku,
                ],
            ];
        }, $candidates));
    }
}
