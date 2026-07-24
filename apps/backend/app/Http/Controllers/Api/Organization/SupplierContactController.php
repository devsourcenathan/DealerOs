<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\SupplierContact;
use Illuminate\Http\Request;

class SupplierContactController extends Controller
{
    public function store(Request $request, Supplier $supplier)
    {
        if ($supplier->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'role' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'is_primary' => 'boolean',
        ]);

        if ($request->boolean('is_primary')) {
            $supplier->contacts()->update(['is_primary' => false]);
        }

        $contact = SupplierContact::create([
            'organization_id' => $supplier->organization_id,
            'supplier_id' => $supplier->id,
            'name' => $request->name,
            'role' => $request->role,
            'email' => $request->email,
            'phone' => $request->phone,
            'is_primary' => $request->boolean('is_primary'),
        ]);

        return response()->json($contact, 201);
    }

    public function update(Request $request, Supplier $supplier, SupplierContact $contact)
    {
        if ($supplier->organization_id !== $request->user()->organization_id || $contact->supplier_id !== $supplier->id) {
            abort(403);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'role' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'is_primary' => 'boolean',
        ]);

        if ($request->boolean('is_primary')) {
            $supplier->contacts()->where('id', '!=', $contact->id)->update(['is_primary' => false]);
        }

        $contact->update($request->only(['name', 'role', 'email', 'phone', 'is_primary']));

        return response()->json($contact);
    }

    public function destroy(Request $request, Supplier $supplier, SupplierContact $contact)
    {
        if ($supplier->organization_id !== $request->user()->organization_id || $contact->supplier_id !== $supplier->id) {
            abort(403);
        }

        $contact->delete();

        return response()->noContent();
    }
}
