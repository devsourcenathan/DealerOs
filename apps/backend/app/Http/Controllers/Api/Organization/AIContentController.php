<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\AI\AIContentGeneratorInterface;
use App\Services\AI\AIProviderNotConfiguredException;
use Illuminate\Http\Request;

class AIContentController extends Controller
{
    public function generate(Request $request, Product $product, AIContentGeneratorInterface $generator)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        try {
            $suggestions = $generator->generateProductContent($product);
        } catch (AIProviderNotConfiguredException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        // The endpoint only ever returns suggestions — applying them to the product
        // is a separate, explicit PUT /organization/products/{id} call the user
        // triggers themselves (human approval before any write, §2.1).
        return response()->json($suggestions);
    }
}
