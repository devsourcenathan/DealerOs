<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function store(Request $request, Order $order)
    {
        if ($order->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'amount_minor' => 'required|integer|min:1',
            'method' => ['required', 'string', Rule::in(Payment::METHODS)],
            'paid_at' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $payment = $order->payments()->create([
            'amount_minor' => $request->amount_minor,
            'currency_code' => $order->currency_code,
            'method' => $request->method,
            'paid_at' => $request->paid_at ?? now(),
            'notes' => $request->notes,
        ]);

        return response()->json($payment, 201);
    }

    public function destroy(Request $request, Order $order, Payment $payment)
    {
        if ($order->organization_id !== $request->user()->organization_id || $payment->order_id !== $order->id) {
            abort(403);
        }

        $payment->delete();

        return response()->noContent();
    }
}
