<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category'),
            'name' => $this->name,
            'description' => $this->description,
            'brand' => $this->brand,
            'sku' => $this->sku,
            'slug' => $this->slug,
            'status' => $this->status,
            'purchase_price_minor' => $this->purchase_price_minor,
            'recommended_price_minor' => $this->recommended_price_minor,
            'selling_price_minor' => $this->selling_price_minor,
            'cost_minor' => $this->cost_minor,
            'currency_code' => $this->currency_code,
            'profit_minor' => $this->profit_minor,
            'margin_pct' => $this->margin_pct,
            'attributes' => $this->attributes,
            'media' => MediaResource::collection($this->whenLoaded('media')),
            'product_suppliers' => $this->whenLoaded('productSuppliers'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
