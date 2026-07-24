<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $organizationId = $request->user()->organization_id;

        $from = $request->filled('from') ? $request->date('from')->startOfDay() : now()->subDays(30)->startOfDay();
        $to = $request->filled('to') ? $request->date('to')->endOfDay() : now()->endOfDay();

        $revenueMinor = (int) Payment::whereHas('order', fn ($q) => $q->where('organization_id', $organizationId))
            ->whereBetween('paid_at', [$from, $to])
            ->sum('amount_minor');

        $expensesMinor = (int) Expense::where('organization_id', $organizationId)
            ->whereBetween('expense_date', [$from, $to])
            ->sum('amount_minor');

        $ordersByStatus = Order::where('organization_id', $organizationId)
            ->whereBetween('ordered_at', [$from, $to])
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $topClients = Payment::whereHas('order', fn ($q) => $q->where('organization_id', $organizationId))
            ->whereBetween('paid_at', [$from, $to])
            ->join('orders', 'orders.id', '=', 'payments.order_id')
            ->join('clients', 'clients.id', '=', 'orders.client_id')
            ->select('clients.id', 'clients.name', DB::raw('sum(payments.amount_minor) as paid_minor'))
            ->groupBy('clients.id', 'clients.name')
            ->orderByDesc('paid_minor')
            ->take(5)
            ->get()
            ->map(fn ($row) => [
                'id' => $row->id,
                'name' => $row->name,
                // Postgres returns aggregate sums as strings via PDO — cast explicitly
                // rather than relying on JS's implicit string-to-number coercion.
                'paid_minor' => (int) $row->paid_minor,
            ]);

        return response()->json([
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'currency_code' => $request->user()->organization->currency?->code,
            'revenue_minor' => $revenueMinor,
            'expenses_minor' => $expensesMinor,
            'profit_minor' => $revenueMinor - $expensesMinor,
            'orders_by_status' => $ordersByStatus,
            'top_clients' => $topClients,
        ]);
    }
}
