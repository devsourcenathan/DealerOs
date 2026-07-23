<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request)
    {
        $organization = $request->user()->organization()->with(['currency', 'taxes'])->first();
        return response()->json($organization);
    }

    public function update(Request $request)
    {
        $organization = $request->user()->organization;

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'currency_id' => 'nullable|exists:currencies,id',
            // logo upload could be added here
        ]);

        $organization->update($request->only(['name', 'currency_id']));

        return response()->json($organization->load(['currency', 'taxes']));
    }
}
