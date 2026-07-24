<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use Illuminate\Http\Request;

class ApiKeyController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            ApiKey::where('organization_id', $request->user()->organization_id)
                ->orderByDesc('created_at')
                ->get(['id', 'name', 'key_prefix', 'last_used_at', 'created_at'])
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'nullable|string|max:255',
        ]);

        ['model' => $apiKey, 'raw_key' => $rawKey] = ApiKey::generate($request->user()->organization_id, $request->name);

        // The raw key is only ever returned here — it cannot be retrieved again afterwards.
        return response()->json([
            'id' => $apiKey->id,
            'name' => $apiKey->name,
            'key_prefix' => $apiKey->key_prefix,
            'key' => $rawKey,
            'created_at' => $apiKey->created_at,
        ], 201);
    }

    public function destroy(Request $request, ApiKey $apiKey)
    {
        if ($apiKey->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $apiKey->delete();

        return response()->noContent();
    }
}
