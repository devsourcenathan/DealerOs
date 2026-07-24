<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Extension;
use Illuminate\Http\Request;

class ExtensionController extends Controller
{
    public function index(Request $request)
    {
        $organization = $request->user()->organization;
        $enabledByExtensionId = $organization->extensions()->get()->keyBy('id');

        $extensions = Extension::where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(function (Extension $extension) use ($enabledByExtensionId) {
                $pivot = $enabledByExtensionId->get($extension->id)?->pivot;

                return [
                    'id' => $extension->id,
                    'key' => $extension->key,
                    'name' => $extension->name,
                    'description' => $extension->description,
                    'category' => $extension->category,
                    'enabled' => (bool) ($pivot->enabled ?? false),
                    'settings' => $pivot?->settings,
                ];
            });

        return response()->json($extensions);
    }

    public function update(Request $request, Extension $extension)
    {
        $request->validate([
            'enabled' => 'required|boolean',
            'settings' => 'nullable|array',
        ]);

        $organization = $request->user()->organization;

        $organization->extensions()->syncWithoutDetaching([
            $extension->id => [
                'enabled' => $request->boolean('enabled'),
                'settings' => $request->input('settings'),
            ],
        ]);

        return response()->json([
            'id' => $extension->id,
            'key' => $extension->key,
            'enabled' => $request->boolean('enabled'),
            'settings' => $request->input('settings'),
        ]);
    }
}
