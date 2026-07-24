<?php

namespace App\Http\Controllers\Api\Organization;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\Social\NullSocialPublisher;
use App\Services\Social\SocialProviderNotConfiguredException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SocialPublishController extends Controller
{
    public const CHANNELS = ['facebook', 'instagram', 'whatsapp', 'telegram'];

    public function publish(Request $request, Product $product, string $channel)
    {
        if ($product->organization_id !== $request->user()->organization_id) {
            abort(403);
        }

        if (!in_array($channel, self::CHANNELS, true)) {
            abort(404);
        }

        // No real channel is implemented yet (no developer/business account configured).
        // config('social.channels.*') stays false for all 4 channels; when a real driver
        // is added, resolve it here based on that flag instead of always using Null.
        $publisher = new NullSocialPublisher($channel);

        try {
            $result = $publisher->publish($product);
        } catch (SocialProviderNotConfiguredException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($result);
    }
}
