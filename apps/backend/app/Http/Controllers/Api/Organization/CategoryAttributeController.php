<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\CategoryAttribute;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryAttributeController extends Controller
{
    public function store(Request $request, Category $category)
    {
        if ($category->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'key' => 'required|string|max:100|regex:/^[a-z0-9_]+$/',
            'label' => 'required|string|max:255',
            'type' => ['required', 'string', Rule::in(CategoryAttribute::TYPES)],
            'unit' => 'nullable|string|max:20',
            'is_required' => 'boolean',
            'options' => 'nullable|array',
            'options.*' => 'string',
            'sort_order' => 'nullable|integer',
        ]);

        $attribute = CategoryAttribute::create([
            'organization_id' => $request->user()->organization_id,
            'category_id' => $category->id,
            'key' => $request->key,
            'label' => $request->label,
            'type' => $request->type,
            'unit' => $request->unit,
            'is_required' => $request->boolean('is_required'),
            'options' => $request->input('options'),
            'sort_order' => $request->input('sort_order', 0),
        ]);

        return response()->json($attribute, 201);
    }

    public function update(Request $request, Category $category, CategoryAttribute $attribute)
    {
        if ($category->organization_id !== $request->user()->organization_id || $attribute->category_id !== $category->id) {
            abort(403);
        }

        $request->validate([
            'key' => 'sometimes|required|string|max:100|regex:/^[a-z0-9_]+$/',
            'label' => 'sometimes|required|string|max:255',
            'type' => ['sometimes', 'required', 'string', Rule::in(CategoryAttribute::TYPES)],
            'unit' => 'nullable|string|max:20',
            'is_required' => 'boolean',
            'options' => 'nullable|array',
            'options.*' => 'string',
            'sort_order' => 'nullable|integer',
        ]);

        $attribute->update($request->only(['key', 'label', 'type', 'unit', 'is_required', 'options', 'sort_order']));

        return response()->json($attribute);
    }

    public function destroy(Request $request, Category $category, CategoryAttribute $attribute)
    {
        if ($category->organization_id !== $request->user()->organization_id || $attribute->category_id !== $category->id) {
            abort(403);
        }

        $attribute->delete();

        return response()->noContent();
    }
}
