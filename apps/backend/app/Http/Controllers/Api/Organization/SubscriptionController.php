<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function show(Request $request)
    {
        $subscription = $request->user()->organization->subscription()->with('plan')->first();

        // Wrapped in an envelope: response()->json(null) does not serialize to a bare
        // "null" body (Symfony's JsonResponse replaces a null top-level payload with an
        // empty object), so "no subscription yet" must be nested to survive encoding.
        return response()->json(['subscription' => $subscription]);
    }
}
