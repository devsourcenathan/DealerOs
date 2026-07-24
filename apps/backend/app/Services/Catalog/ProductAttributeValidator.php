<?php

namespace App\Services\Catalog;

use App\Models\Category;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Validates a product's dynamic attribute values against its category's
 * attribute schema before the JSONB payload is persisted
 * (CODE_QUALITY_STANDARDS.md §5.2: no unvalidated write, no EAV drift).
 */
class ProductAttributeValidator
{
    /**
     * @param  array<string, mixed>  $input
     * @return array<string, mixed> type-casted values, ready for JSONB storage
     *
     * @throws ValidationException
     */
    public function validate(Category $category, array $input): array
    {
        $schema = $category->categoryAttributes;
        $allowedKeys = $schema->pluck('key')->all();

        $unknown = array_diff(array_keys($input), $allowedKeys);
        if (!empty($unknown)) {
            throw ValidationException::withMessages([
                'attributes' => ['Attributs inconnus pour cette catégorie: ' . implode(', ', $unknown)],
            ]);
        }

        $rules = [];
        foreach ($schema as $attribute) {
            $fieldRules = [$attribute->is_required ? 'required' : 'nullable'];
            $fieldRules[] = match ($attribute->type) {
                'text' => 'string|max:500',
                'number' => 'numeric',
                'boolean' => 'boolean',
                'select' => Rule::in($attribute->options ?? []),
                default => 'string',
            };
            $rules["attributes.{$attribute->key}"] = $fieldRules;
        }

        $validated = Validator::make(['attributes' => $input], $rules)->validate();
        $values = $validated['attributes'] ?? [];

        $result = [];
        foreach ($schema as $attribute) {
            if (!array_key_exists($attribute->key, $values)) {
                continue;
            }

            $value = $values[$attribute->key];
            $result[$attribute->key] = match ($attribute->type) {
                'number' => $value === null ? null : (float) $value,
                'boolean' => (bool) $value,
                default => $value,
            };
        }

        return $result;
    }
}
