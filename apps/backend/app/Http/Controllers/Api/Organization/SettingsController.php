<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Services\Media\PublicMediaUrlResolver;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(Request $request)
    {
        $organization = $request->user()->organization()->with(['currency', 'taxes', 'media'])->first();

        return response()->json($this->withLogoUrl($organization));
    }

    public function update(Request $request)
    {
        $organization = $request->user()->organization;

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'currency_id' => 'nullable|exists:currencies,id',
            'primary_color' => 'nullable|regex:/^#[0-9a-fA-F]{6}$/',
        ]);

        $organization->update($request->only(['name', 'currency_id', 'primary_color']));

        return response()->json($this->withLogoUrl($organization->load(['currency', 'taxes', 'media'])));
    }

    private function withLogoUrl($organization)
    {
        $logo = $organization->media->firstWhere('collection_name', 'logo');
        $organization->logo_url = $logo ? PublicMediaUrlResolver::resolve($logo) : null;
        $organization->shop_domain = config('app.shop_domain');

        return $organization;
    }
}
