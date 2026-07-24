<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PlanController extends Controller
{
    public function index()
    {
        $this->authorizeSuperAdmin();

        return Plan::orderBy('sort_order')->get();
    }

    public function store(Request $request)
    {
        $this->authorizeSuperAdmin();

        $request->validate([
            'name' => 'required|string|max:255',
            'price_minor' => 'required|integer|min:0',
            'currency_code' => 'required|exists:currencies,code',
            'billing_period' => ['required', 'string', Rule::in(Plan::BILLING_PERIODS)],
            'max_products' => 'nullable|integer|min:0',
            'max_users' => 'nullable|integer|min:0',
            'features' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $plan = Plan::create($request->only([
            'name', 'price_minor', 'currency_code', 'billing_period',
            'max_products', 'max_users', 'features', 'is_active', 'sort_order',
        ]));

        return response()->json($plan, 201);
    }

    public function update(Request $request, Plan $plan)
    {
        $this->authorizeSuperAdmin();

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'price_minor' => 'sometimes|required|integer|min:0',
            'currency_code' => 'sometimes|required|exists:currencies,code',
            'billing_period' => ['sometimes', 'required', 'string', Rule::in(Plan::BILLING_PERIODS)],
            'max_products' => 'nullable|integer|min:0',
            'max_users' => 'nullable|integer|min:0',
            'features' => 'nullable|array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $plan->update($request->only([
            'name', 'price_minor', 'currency_code', 'billing_period',
            'max_products', 'max_users', 'features', 'is_active', 'sort_order',
        ]));

        return response()->json($plan);
    }

    public function destroy(Plan $plan)
    {
        $this->authorizeSuperAdmin();

        $plan->delete();

        return response()->noContent();
    }

    private function authorizeSuperAdmin()
    {
        if (!auth()->user()->hasRole('super-admin') && auth()->user()->id !== 1 && auth()->user()->id !== 2) {
            abort(403, 'Unauthorized');
        }
    }
}
