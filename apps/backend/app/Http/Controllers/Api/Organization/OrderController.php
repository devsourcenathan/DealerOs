<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\Sales\InvalidOrderStatusTransitionException;
use App\Services\Sales\OrderNumberGenerator;
use App\Services\Sales\OrderStatusTransitioner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function __construct(
        protected OrderNumberGenerator $orderNumberGenerator,
        protected OrderStatusTransitioner $statusTransitioner,
    ) {
    }

    public function index(Request $request)
    {
        $orders = Order::where('organization_id', $request->user()->organization_id)
            ->with(['client', 'payments'])
            ->latest('ordered_at')
            ->get();

        return response()->json($orders);
    }

    public function show(Request $request, Order $order)
    {
        if ($order->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        return response()->json($order->load(['client', 'items.product', 'payments']));
    }

    public function store(Request $request)
    {
        $organizationId = $request->user()->organization_id;

        $request->validate([
            'client_id' => 'required|integer|exists:clients,id',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'notes' => 'nullable|string',
            'delivery_address' => 'nullable|string',
            'delivery_city' => 'nullable|string|max:255',
        ]);

        $client = Client::where('organization_id', $organizationId)->findOrFail($request->client_id);

        $organization = $request->user()->organization;
        $currencyCode = $organization->currency?->code;
        if (!$currencyCode) {
            return response()->json(['message' => "Aucune devise définie pour l'organisation."], 422);
        }

        $order = DB::transaction(function () use ($request, $organizationId, $client, $currencyCode, $organization) {
            $subtotalMinor = 0;
            $lineItems = [];

            foreach ($request->items as $item) {
                // Price is always read from the product server-side — never trusted from
                // the client — and frozen onto the order item at creation time.
                $product = Product::where('organization_id', $organizationId)->findOrFail($item['product_id']);
                $quantity = (int) $item['quantity'];
                $lineTotal = $product->selling_price_minor * $quantity;
                $subtotalMinor += $lineTotal;

                $lineItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'unit_price_minor' => $product->selling_price_minor,
                    'quantity' => $quantity,
                    'line_total_minor' => $lineTotal,
                ];
            }

            $defaultTax = $organization->taxes()->where('is_default', true)->first();
            $taxMinor = $defaultTax ? (int) round($subtotalMinor * ((float) $defaultTax->rate / 100)) : 0;

            $order = Order::create([
                'organization_id' => $organizationId,
                'client_id' => $client->id,
                'order_number' => $this->orderNumberGenerator->generateUnique($organizationId),
                'status' => Order::STATUS_PENDING,
                'subtotal_minor' => $subtotalMinor,
                'tax_minor' => $taxMinor,
                'total_minor' => $subtotalMinor + $taxMinor,
                'currency_code' => $currencyCode,
                'delivery_address' => $request->delivery_address,
                'delivery_city' => $request->delivery_city,
                'notes' => $request->notes,
                'ordered_at' => now(),
            ]);

            foreach ($lineItems as $lineItem) {
                $order->items()->create($lineItem);
            }

            return $order;
        });

        return response()->json($order->load(['client', 'items', 'payments']), 201);
    }

    public function update(Request $request, Order $order)
    {
        if ($order->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'notes' => 'nullable|string',
            'delivery_address' => 'nullable|string',
            'delivery_city' => 'nullable|string|max:255',
            'carrier' => 'nullable|string|max:255',
            'tracking_number' => 'nullable|string|max:255',
        ]);

        $order->update($request->only(['notes', 'delivery_address', 'delivery_city', 'carrier', 'tracking_number']));

        return response()->json($order->load(['client', 'items', 'payments']));
    }

    public function updateStatus(Request $request, Order $order)
    {
        if ($order->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        $request->validate([
            'status' => ['required', 'string', Rule::in(Order::STATUSES)],
        ]);

        try {
            $this->statusTransitioner->transition($order, $request->status);
        } catch (InvalidOrderStatusTransitionException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($order->load(['client', 'items', 'payments']));
    }
}
