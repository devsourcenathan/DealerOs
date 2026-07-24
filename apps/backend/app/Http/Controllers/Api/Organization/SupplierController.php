<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SupplierController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Supplier::where('organization_id', $request->user()->organization_id)
                ->with('contacts')
                ->orderBy('name')
                ->get()
        );
    }

    public function show(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json($supplier->load(['contacts', 'productSuppliers.product']));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'website' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'status' => ['nullable', 'string', Rule::in(Supplier::STATUSES)],
        ]);

        $supplier = Supplier::create([
            'organization_id' => $request->user()->organization_id,
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'website' => $request->website,
            'notes' => $request->notes,
            'status' => $request->input('status', 'active'),
        ]);

        return response()->json($supplier->load('contacts'), 201);
    }

    public function update(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'website' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'status' => ['nullable', 'string', Rule::in(Supplier::STATUSES)],
        ]);

        $supplier->update($request->only(['name', 'email', 'phone', 'address', 'website', 'notes', 'status']));

        return response()->json($supplier->load('contacts'));
    }

    public function destroy(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $supplier->delete();

        return response()->noContent();
    }
}
