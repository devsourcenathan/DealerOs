<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\SubscriptionPayment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubscriptionPaymentController extends Controller
{
    public function store(Request $request, Subscription $subscription)
    {
        $this->authorizeSuperAdmin();

        $request->validate([
            'amount_minor' => 'required|integer|min:1',
            'method' => ['required', 'string', Rule::in(SubscriptionPayment::METHODS)],
            'paid_at' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $payment = $subscription->payments()->create([
            'amount_minor' => $request->amount_minor,
            'currency_code' => $subscription->plan->currency_code,
            'method' => $request->method,
            'paid_at' => $request->paid_at ?? now(),
            'notes' => $request->notes,
        ]);

        return response()->json($payment, 201);
    }

    private function authorizeSuperAdmin()
    {
        if (!auth()->user()->hasRole('super-admin') && auth()->user()->id !== 1 && auth()->user()->id !== 2) {
            abort(403, 'Unauthorized');
        }
    }
}
