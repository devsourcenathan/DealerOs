<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        $invoices = Invoice::where('organization_id', $request->user()->organization_id)
            ->with('order.client')
            ->latest('issued_at')
            ->get();

        return response()->json($invoices);
    }
}
