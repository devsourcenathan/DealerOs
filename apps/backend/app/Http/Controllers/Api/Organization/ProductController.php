<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use App\Services\Catalog\ProductAttributeValidator;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function __construct(protected ProductAttributeValidator $attributeValidator)
    {
    }

    public function index(Request $request)
    {
        $products = Product::where('organization_id', $request->user()->organization_id)
            ->with(['category', 'media'])
            ->latest()
            ->get();

        return response()->json(ProductResource::collection($products));
    }

    public function show(Request $request, Product $product)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json(new ProductResource($product->load(['category.categoryAttributes', 'media', 'productSuppliers.supplier'])));
    }

    public function store(Request $request)
    {
        $organizationId = $request->user()->organization_id;

        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'brand' => 'nullable|string|max:255',
            'category_id' => 'required|integer|exists:categories,id',
            'sku' => 'required|string|max:100',
            'status' => ['nullable', 'string', Rule::in(Product::STATUSES)],
            'purchase_price_minor' => 'nullable|integer|min:0',
            'recommended_price_minor' => 'nullable|integer|min:0',
            'selling_price_minor' => 'nullable|integer|min:0',
            'cost_minor' => 'nullable|integer|min:0',
            'currency_code' => 'nullable|string|size:3|exists:currencies,code',
            'attributes' => 'nullable|array',
        ]);

        $category = Category::where('organization_id', $organizationId)->findOrFail($request->category_id);

        $existingSku = Product::where('organization_id', $organizationId)
            ->where('sku', $request->sku)
            ->exists();
        if ($existingSku) {
            return response()->json(['message' => 'Ce SKU est déjà utilisé.'], 422);
        }

        $validatedAttributes = $this->attributeValidator->validate($category, $request->input('attributes', []));

        $currencyCode = $request->input('currency_code') ?? $request->user()->organization->currency?->code;
        if (!$currencyCode) {
            return response()->json(['message' => "Aucune devise définie pour l'organisation."], 422);
        }

        $product = Product::create([
            'organization_id' => $organizationId,
            'category_id' => $category->id,
            'name' => $request->name,
            'description' => $request->description,
            'brand' => $request->brand,
            'sku' => $request->sku,
            'status' => $request->input('status', 'draft'),
            'purchase_price_minor' => $request->input('purchase_price_minor', 0),
            'recommended_price_minor' => $request->input('recommended_price_minor'),
            'selling_price_minor' => $request->input('selling_price_minor', 0),
            'cost_minor' => $request->input('cost_minor', 0),
            'currency_code' => $currencyCode,
            'attributes' => $validatedAttributes,
        ]);

        return response()->json(new ProductResource($product->load(['category', 'media'])), 201);
    }

    public function update(Request $request, Product $product)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'brand' => 'nullable|string|max:255',
            'category_id' => 'sometimes|required|integer|exists:categories,id',
            'sku' => 'sometimes|required|string|max:100',
            'status' => ['nullable', 'string', Rule::in(Product::STATUSES)],
            'purchase_price_minor' => 'nullable|integer|min:0',
            'recommended_price_minor' => 'nullable|integer|min:0',
            'selling_price_minor' => 'nullable|integer|min:0',
            'cost_minor' => 'nullable|integer|min:0',
            'currency_code' => 'nullable|string|size:3|exists:currencies,code',
            'attributes' => 'nullable|array',
            'reason' => 'nullable|string|max:255',
        ]);

        $category = $product->category;
        if ($request->has('category_id')) {
            $category = Category::where('organization_id', $product->organization_id)->findOrFail($request->category_id);
        }

        if ($request->has('sku')) {
            $existingSku = Product::where('organization_id', $product->organization_id)
                ->where('sku', $request->sku)
                ->where('id', '!=', $product->id)
                ->exists();
            if ($existingSku) {
                return response()->json(['message' => 'Ce SKU est déjà utilisé.'], 422);
            }
        }

        $data = $request->only([
            'name', 'description', 'brand', 'sku', 'status',
            'purchase_price_minor', 'recommended_price_minor', 'selling_price_minor', 'cost_minor', 'currency_code',
        ]);
        $data['category_id'] = $category->id;

        if ($request->has('attributes')) {
            $data['attributes'] = $this->attributeValidator->validate($category, $request->input('attributes', []));
        }

        if ($request->filled('reason')) {
            $product->priceChangeReason = $request->input('reason');
        }

        $product->update($data);

        return response()->json(new ProductResource($product->load(['category', 'media'])));
    }

    public function destroy(Request $request, Product $product)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $product->delete();

        return response()->noContent();
    }
}
