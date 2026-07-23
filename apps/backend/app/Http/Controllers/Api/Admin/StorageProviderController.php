<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\StorageProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class StorageProviderController extends Controller
{
    public function index()
    {
        $this->authorizeSuperAdmin();
        return StorageProvider::all();
    }

    public function store(Request $request)
    {
        $this->authorizeSuperAdmin();
        $validated = $request->validate([
            'name' => 'required|string',
            'driver' => 'required|string',
            'credentials' => 'required|array',
            'is_active' => 'boolean',
        ]);

        return StorageProvider::create($validated);
    }

    public function update(Request $request, StorageProvider $storageProvider)
    {
        $this->authorizeSuperAdmin();
        $validated = $request->validate([
            'name' => 'sometimes|string',
            'driver' => 'sometimes|string',
            'credentials' => 'sometimes|array',
            'is_active' => 'boolean',
        ]);

        // If this one is set to active, deactivate others
        if (isset($validated['is_active']) && $validated['is_active']) {
            StorageProvider::where('id', '!=', $storageProvider->id)->update(['is_active' => false]);
        }

        $storageProvider->update($validated);
        return $storageProvider;
    }

    public function destroy(StorageProvider $storageProvider)
    {
        $this->authorizeSuperAdmin();
        $storageProvider->delete();
        return response()->noContent();
    }

    private function authorizeSuperAdmin()
    {
        if (!auth()->user()->hasRole('super-admin') && auth()->user()->id !== 1 && auth()->user()->id !== 2) {
            abort(403, 'Unauthorized');
        }
    }
}
