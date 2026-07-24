<?php

namespace App\Services\Catalog;

use App\Models\Product;
use Illuminate\Support\Collection;

/**
 * Pairwise duplicate detection over a bounded product set, in plain PHP
 * (no Postgres-only extension like pg_trgm) so it stays portable across the
 * SQLite test database and the Postgres dev/prod database alike.
 */
class DuplicateDetector
{
    public const DEFAULT_THRESHOLD = 75.0;

    /**
     * @param  Collection<int, Product>  $products
     * @return array<int, array{product_a: Product, product_b: Product, score: float}>
     */
    public function findCandidates(Collection $products, float $threshold = self::DEFAULT_THRESHOLD): array
    {
        $items = $products->values();
        $count = $items->count();
        $candidates = [];

        for ($i = 0; $i < $count; $i++) {
            for ($j = $i + 1; $j < $count; $j++) {
                $score = $this->similarityScore($items[$i], $items[$j]);
                if ($score >= $threshold) {
                    $candidates[] = ['product_a' => $items[$i], 'product_b' => $items[$j], 'score' => $score];
                }
            }
        }

        usort($candidates, fn (array $a, array $b) => $b['score'] <=> $a['score']);

        return $candidates;
    }

    protected function similarityScore(Product $a, Product $b): float
    {
        similar_text(strtolower($a->name), strtolower($b->name), $percent);
        $score = $percent;

        if ($a->category_id === $b->category_id) {
            $score += 8;
        }

        if ($a->brand && $b->brand && strtolower($a->brand) === strtolower($b->brand)) {
            $score += 5;
        }

        return min($score, 100.0);
    }
}
