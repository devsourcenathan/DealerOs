<?php

namespace App\Services\Social;

use App\Models\Product;

/**
 * Réseaux sociaux derrière un adaptateur (même principe que App\Services\AI) : le
 * domaine ne dépend jamais du SDK d'un réseau précis. Une implémentation concrète
 * (Facebook, Instagram, WhatsApp, Telegram...) doit implémenter cette interface et
 * être branchée dans AppServiceProvider selon config('social.channels.{canal}').
 */
interface SocialPublisherInterface
{
    /**
     * @return array{success: bool, url: ?string}
     *
     * @throws SocialProviderNotConfiguredException
     */
    public function publish(Product $product): array;
}
