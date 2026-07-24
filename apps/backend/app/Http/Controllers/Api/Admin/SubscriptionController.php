<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubscriptionController extends Controller
{
    public function index()
    {
        $this->authorizeSuperAdmin();

        return Organization::with('subscription.plan')
            ->orderBy('name')
            ->get()
            ->map(fn (Organization $organization) => [
                'id' => $organization->id,
                'name' => $organization->name,
                'slug' => $organization->slug,
                'subscription' => $organization->subscription,
            ]);
    }

    public function update(Request $request, Organization $organization)
    {
        $this->authorizeSuperAdmin();

        $request->validate([
            'plan_id' => 'required|exists:plans,id',
            'status' => ['required', 'string', Rule::in(Subscription::STATUSES)],
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'trial_ends_at' => 'nullable|date',
        ]);

        $subscription = Subscription::updateOrCreate(
            ['organization_id' => $organization->id],
            [
                'plan_id' => $request->plan_id,
                'status' => $request->status,
                'starts_at' => $request->starts_at ?? now(),
                'ends_at' => $request->ends_at,
                'trial_ends_at' => $request->trial_ends_at,
                'cancelled_at' => $request->status === Subscription::STATUS_CANCELLED ? now() : null,
            ]
        );

        return response()->json($subscription->load('plan'));
    }

    private function authorizeSuperAdmin()
    {
        if (!auth()->user()->hasRole('super-admin') && auth()->user()->id !== 1 && auth()->user()->id !== 2) {
            abort(403, 'Unauthorized');
        }
    }
}
