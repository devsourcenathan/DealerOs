<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Product;
use App\Services\Media\PublicMediaUrlResolver;
use Barryvdh\DomPDF\Facade\Pdf;

class CataloguePdfController extends Controller
{
    public function __invoke(Organization $organization)
    {
        $products = Product::where('organization_id', $organization->id)
            ->where('status', 'active')
            ->with(['media', 'currency', 'category'])
            ->orderBy('name')
            ->get();

        foreach ($products as $product) {
            $firstMedia = $product->media->first();
            $product->photo_url = $firstMedia ? PublicMediaUrlResolver::resolve($firstMedia) : null;
        }

        // Product photos are presigned S3/R2 URLs we generate ourselves (PublicMediaUrlResolver),
        // never user input, so enabling remote image fetching here carries no SSRF risk.
        $pdf = Pdf::setOptions(['isRemoteEnabled' => true])
            ->loadView('shop.catalogue-pdf', [
                'organization' => $organization,
                'products' => $products,
            ]);

        return $pdf->download(($organization->slug ?: 'catalogue').'-catalogue.pdf');
    }
}
