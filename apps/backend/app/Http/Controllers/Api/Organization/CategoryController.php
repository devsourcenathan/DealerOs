<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Category::where('organization_id', $request->user()->organization_id)
                ->with('categoryAttributes')
                ->orderBy('name')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string|in:active,inactive',
        ]);

        $category = Category::create([
            'organization_id' => $request->user()->organization_id,
            'name' => $request->name,
            'description' => $request->description,
            'status' => $request->status ?? 'active',
        ]);

        return response()->json($category->load('categoryAttributes'), 201);
    }

    public function update(Request $request, Category $category)
    {
        if ($category->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'sometimes|required|string|in:active,inactive',
        ]);

        $category->update($request->only(['name', 'description', 'status']));

        return response()->json($category->load('categoryAttributes'));
    }

    public function destroy(Request $request, Category $category)
    {
        if ($category->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        if (Product::where('category_id', $category->id)->exists()) {
            return response()->json(['message' => 'Impossible de supprimer une catégorie contenant des produits.'], 400);
        }

        $category->delete();

        return response()->noContent();
    }
}
