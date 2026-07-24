<?php

namespace App\Services\AI;

use App\Models\Product;

/**
 * IA derrière un adaptateur (CODE_QUALITY_STANDARDS.md §2.1) : le domaine ne dépend
 * jamais d'un SDK fournisseur précis. Une implémentation concrète (OpenAI, Claude,
 * Mistral...) doit implémenter cette interface et être branchée dans
 * AppServiceProvider selon config('ai.driver') — voir NullAIProvider pour le
 * comportement par défaut tant qu'aucun fournisseur n'est configuré.
 */
interface AIContentGeneratorInterface
{
    /**
     * @return array{title: string, description: string, hashtags: array<int, string>}
     *
     * @throws AIProviderNotConfiguredException
     */
    public function generateProductContent(Product $product): array;
}
