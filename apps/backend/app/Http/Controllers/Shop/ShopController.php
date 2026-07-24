<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Organization;
use App\Models\Product;
use App\Services\Media\PublicMediaUrlResolver;
use Illuminate\Http\Request;
use Spatie\Sitemap\Sitemap;
use Spatie\Sitemap\Tags\Url;

class ShopController extends Controller
{
    private function attachLogoUrl(Organization $organization): Organization
    {
        $logo = $organization->media()->where('collection_name', 'logo')->first();
        $organization->logo_url = $logo ? PublicMediaUrlResolver::resolve($logo) : null;

        return $organization;
    }

    public function index(Request $request, Organization $organization)
    {
        $this->attachLogoUrl($organization);

        $query = Product::where('organization_id', $organization->id)->where('status', 'active');

        if ($request->filled('q')) {
            $query->where('name', 'like', '%'.$request->string('q').'%');
        }

        if ($request->filled('category')) {
            $query->where('category_id', $request->integer('category'));
        }

        // Deliberately not cached: caching a hydrated paginator of Eloquent models (with
        // relations) via a persistent store is fragile across (de)serialization — the
        // actually expensive part (S3 URL signing) is what PublicMediaUrlResolver caches,
        // as a plain string, which is safe. This query itself is cheap and indexed.
        $products = $query->with(['media', 'currency'])->latest('id')->paginate(24);

        foreach ($products as $product) {
            $firstMedia = $product->media->first();
            $product->photo_url = $firstMedia ? PublicMediaUrlResolver::resolve($firstMedia) : null;
        }

        $categories = Category::where('organization_id', $organization->id)->orderBy('name')->get();

        return view('shop.index', [
            'organization' => $organization,
            'products' => $products,
            'categories' => $categories,
            'query' => $request->string('q')->toString(),
            'selectedCategory' => $request->integer('category'),
        ]);
    }

    public function show(Request $request, Organization $organization, Product $product)
    {
        if ($product->organization_id !== $organization->id || $product->status !== 'active') {
            abort(404);
        }

        $this->attachLogoUrl($organization);

        $product->load(['media', 'category', 'currency']);
        $photoUrls = $product->media->map(fn ($media) => PublicMediaUrlResolver::resolve($media))->filter()->values();

        return view('shop.product', [
            'organization' => $organization,
            'product' => $product,
            'photoUrls' => $photoUrls,
        ]);
    }

    public function sitemap(Organization $organization)
    {
        $sitemap = Sitemap::create()
            ->add(Url::create(route('shop.index', $organization))->setPriority(1.0));

        Product::where('organization_id', $organization->id)
            ->where('status', 'active')
            ->select('slug', 'updated_at')
            ->chunk(200, function ($products) use ($sitemap, $organization) {
                foreach ($products as $product) {
                    $sitemap->add(
                        Url::create(route('shop.product', [$organization, $product]))
                            ->setLastModificationDate($product->updated_at)
                            ->setPriority(0.8)
                    );
                }
            });

        return $sitemap->toResponse(request());
    }
}
