<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Tax;
use Illuminate\Http\Request;

class TaxController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Tax::where('organization_id', $request->user()->organization_id)->orderBy('name')->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'rate' => 'required|numeric|min:0|max:100',
            'is_default' => 'boolean',
        ]);

        $organizationId = $request->user()->organization_id;

        if ($request->boolean('is_default')) {
            Tax::where('organization_id', $organizationId)->update(['is_default' => false]);
        }

        $tax = Tax::create([
            'organization_id' => $organizationId,
            'name' => $request->name,
            'rate' => $request->rate,
            'is_default' => $request->boolean('is_default'),
        ]);

        return response()->json($tax, 201);
    }

    public function update(Request $request, Tax $tax)
    {
        if ($tax->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'rate' => 'sometimes|required|numeric|min:0|max:100',
            'is_default' => 'boolean',
        ]);

        if ($request->boolean('is_default')) {
            Tax::where('organization_id', $tax->organization_id)
                ->where('id', '!=', $tax->id)
                ->update(['is_default' => false]);
        }

        $tax->update($request->only(['name', 'rate', 'is_default']));

        return response()->json($tax);
    }

    public function destroy(Request $request, Tax $tax)
    {
        if ($tax->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $tax->delete();

        return response()->noContent();
    }
}
