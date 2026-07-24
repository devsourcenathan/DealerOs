<?php

namespace App\Models;

use App\Services\Catalog\PricingCalculator;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Contracts\Activity;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Spatie\Sluggable\HasSlug;
use Spatie\Sluggable\SlugOptions;

class Product extends Model
{
    use HasFactory, LogsActivity, SoftDeletes, HasSlug;

    public const STATUSES = ['draft', 'active', 'archived'];

    protected $fillable = [
        'organization_id',
        'category_id',
        'name',
        'description',
        'brand',
        'sku',
        'slug',
        'status',
        'purchase_price_minor',
        'recommended_price_minor',
        'selling_price_minor',
        'cost_minor',
        'currency_code',
        'attributes',
    ];

    protected $casts = [
        'purchase_price_minor' => 'integer',
        'recommended_price_minor' => 'integer',
        'selling_price_minor' => 'integer',
        'cost_minor' => 'integer',
        'attributes' => 'array',
    ];

    protected $appends = [
        'profit_minor',
        'margin_pct',
    ];

    /**
     * Set by the controller before ->update() when a price change reason is supplied.
     * Not persisted; only tapped into the activity log entry (CODE_QUALITY_STANDARDS.md §5.3.4).
     */
    public ?string $priceChangeReason = null;

    public function getSlugOptions(): SlugOptions
    {
        return SlugOptions::create()
            ->generateSlugsFrom('name')
            ->saveSlugsTo('slug')
            ->doNotGenerateSlugsOnUpdate()
            ->extraScope(fn ($builder) => $builder->where('organization_id', $this->organization_id));
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function tapActivity(Activity $activity, string $eventName): void
    {
        if (!empty($this->priceChangeReason)) {
            $activity->properties = $activity->properties->put('reason', $this->priceChangeReason);
        }
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'currency_code', 'code');
    }

    public function productSuppliers(): HasMany
    {
        return $this->hasMany(ProductSupplier::class);
    }

    public function media(): MorphMany
    {
        return $this->morphMany(Media::class, 'model');
    }

    public function getProfitMinorAttribute(): int
    {
        return PricingCalculator::profitMinor($this->selling_price_minor, $this->cost_minor);
    }

    public function getMarginPctAttribute(): ?float
    {
        return PricingCalculator::marginPct($this->selling_price_minor, $this->cost_minor);
    }
}
