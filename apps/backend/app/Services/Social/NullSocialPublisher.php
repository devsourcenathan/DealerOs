<?php

namespace App\Services\Social;

use App\Models\Product;

/**
 * Default binding for SocialPublisherInterface for any channel not enabled in
 * config('social.channels'). Always refuses explicitly rather than pretending to
 * publish — CODE_QUALITY_STANDARDS.md §8.1.
 */
class NullSocialPublisher implements SocialPublisherInterface
{
    public function __construct(protected string $channel)
    {
    }

    public function publish(Product $product): array
    {
        throw new SocialProviderNotConfiguredException($this->channel);
    }
}
