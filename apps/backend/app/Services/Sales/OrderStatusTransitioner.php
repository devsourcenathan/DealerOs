<?php

namespace App\Services\Sales;

use App\Models\Order;

/**
 * Validates an order status transition against Order::ALLOWED_TRANSITIONS before
 * applying it — an invalid transition must fail explicitly, never silently
 * (CODE_QUALITY_STANDARDS.md §5.3.5).
 */
class OrderStatusTransitioner
{
    public function transition(Order $order, string $toStatus): Order
    {
        $allowed = Order::ALLOWED_TRANSITIONS[$order->status] ?? [];

        if (!in_array($toStatus, $allowed, true)) {
            throw new InvalidOrderStatusTransitionException($order->status, $toStatus);
        }

        $order->status = $toStatus;

        if ($toStatus === Order::STATUS_DELIVERED) {
            $order->delivered_at = now();
        }

        $order->save();

        return $order;
    }
}
