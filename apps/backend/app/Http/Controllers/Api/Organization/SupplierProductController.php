<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductSupplier;
use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierProductController extends Controller
{
    public function index(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json($supplier->productSuppliers()->with('product')->get());
    }

    public function store(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $organizationId = $supplier->organization_id;

        $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'supplier_sku' => 'nullable|string|max:255',
            'price_minor' => 'required|integer|min:0',
            'currency_code' => 'nullable|string|size:3|exists:currencies,code',
        ]);

        $product = Product::where('organization_id', $organizationId)->findOrFail($request->product_id);

        $exists = ProductSupplier::where('product_id', $product->id)->where('supplier_id', $supplier->id)->exists();
        if ($exists) {
            return response()->json(['message' => 'Ce produit est déjà associé à ce fournisseur.'], 422);
        }

        $productSupplier = ProductSupplier::create([
            'organization_id' => $organizationId,
            'product_id' => $product->id,
            'supplier_id' => $supplier->id,
            'supplier_sku' => $request->supplier_sku,
            'price_minor' => $request->price_minor,
            'currency_code' => $request->input('currency_code') ?? $product->currency_code,
        ]);

        return response()->json($productSupplier->load('product'), 201);
    }

    public function update(Request $request, Supplier $supplier, ProductSupplier $productSupplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id || $productSupplier->supplier_id !== $supplier->id) {
            abort(403);
        }

        $request->validate([
            'supplier_sku' => 'nullable|string|max:255',
            'price_minor' => 'sometimes|required|integer|min:0',
            'currency_code' => 'nullable|string|size:3|exists:currencies,code',
            'reason' => 'nullable|string|max:255',
        ]);

        if ($request->filled('reason')) {
            $productSupplier->priceChangeReason = $request->input('reason');
        }

        $productSupplier->update($request->only(['supplier_sku', 'price_minor', 'currency_code']));

        return response()->json($productSupplier->load('product'));
    }

    public function destroy(Request $request, Supplier $supplier, ProductSupplier $productSupplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id || $productSupplier->supplier_id !== $supplier->id) {
            abort(403);
        }

        $productSupplier->delete();

        return response()->noContent();
    }
}
