<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Order;
use App\Services\Sales\InvoiceNumberGenerator;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\UniqueConstraintViolationException;

class InvoicePdfController extends Controller
{
    public function __invoke(Order $order, InvoiceNumberGenerator $invoiceNumberGenerator)
    {
        if ($order->organization_id !== auth()->user()->organization_id) {
            abort(403);
        }

        $invoice = Invoice::where('order_id', $order->id)->first();

        if (!$invoice) {
            try {
                $invoice = Invoice::create([
                    'organization_id' => $order->organization_id,
                    'order_id' => $order->id,
                    'invoice_number' => $invoiceNumberGenerator->generateUnique($order->organization_id),
                    'status' => Invoice::STATUS_ISSUED,
                    'issued_at' => now(),
                ]);
            } catch (UniqueConstraintViolationException $e) {
                // A concurrent request already created it — reuse the existing invoice
                // number rather than issuing a second one for the same order.
                $invoice = Invoice::where('order_id', $order->id)->firstOrFail();
            }
        }

        $order->load(['client', 'items', 'organization.currency']);

        $pdf = Pdf::loadView('invoices.pdf', [
            'invoice' => $invoice,
            'order' => $order,
            'organization' => $order->organization,
        ]);

        return $pdf->download($invoice->invoice_number.'.pdf');
    }
}
