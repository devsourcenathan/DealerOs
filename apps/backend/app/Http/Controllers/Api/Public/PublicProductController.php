<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Product;
use Illuminate\Http\Request;

class PublicProductController extends Controller
{
    public function index(Request $request, Organization $organization)
    {
        $this->authorizeOrganization($request, $organization);

        $products = Product::where('organization_id', $organization->id)
            ->where('status', 'active')
            ->with(['category', 'currency'])
            ->paginate(50);

        return response()->json($products->through(fn (Product $product) => $this->formatProduct($product)));
    }

    public function show(Request $request, Organization $organization, Product $product)
    {
        $this->authorizeOrganization($request, $organization);

        if ($product->organization_id !== $organization->id || $product->status !== 'active') {
            abort(404);
        }

        return response()->json($this->formatProduct($product->load(['category', 'currency', 'media'])));
    }

    protected function authorizeOrganization(Request $request, Organization $organization): void
    {
        if ((int) $request->attributes->get('api_key_organization_id') !== $organization->id) {
            abort(403, "Cette clé API n'a pas accès à cette organisation.");
        }
    }

    protected function formatProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'name' => $product->name,
            'description' => $product->description,
            'brand' => $product->brand,
            'sku' => $product->sku,
            'category' => $product->category?->name,
            'selling_price_minor' => $product->selling_price_minor,
            'currency_code' => $product->currency_code,
            'attributes' => $product->attributes,
        ];
    }
}
