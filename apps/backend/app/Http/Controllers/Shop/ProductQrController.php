<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Product;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Http\Response;

class ProductQrController extends Controller
{
    public function __invoke(Organization $organization, Product $product)
    {
        if ($product->organization_id !== $organization->id || $product->status !== 'active') {
            abort(404);
        }

        $qrCode = new QrCode(data: route('shop.product', [$organization, $product]), size: 300, margin: 10);
        $result = (new PngWriter())->write($qrCode);

        return new Response($result->getString(), 200, ['Content-Type' => $result->getMimeType()]);
    }
}
