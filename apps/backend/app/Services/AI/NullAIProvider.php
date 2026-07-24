<?php

namespace App\Services\AI;

use App\Models\Product;

/**
 * Default binding for AIContentGeneratorInterface when no LLM provider is configured
 * (AI_PROVIDER=null, the default). Always refuses explicitly rather than fabricating
 * content or silently doing nothing — CODE_QUALITY_STANDARDS.md §8.1: never absorb
 * an error, surface it with clear context.
 */
class NullAIProvider implements AIContentGeneratorInterface
{
    public function generateProductContent(Product $product): array
    {
        throw new AIProviderNotConfiguredException();
    }
}
