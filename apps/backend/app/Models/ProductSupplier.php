<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\Contracts\Activity;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class ProductSupplier extends Model
{
    use HasFactory, LogsActivity;

    protected $table = 'product_supplier';

    protected $fillable = [
        'organization_id',
        'product_id',
        'supplier_id',
        'supplier_sku',
        'price_minor',
        'currency_code',
        'notes',
    ];

    protected $casts = [
        'price_minor' => 'integer',
    ];

    /**
     * Set by the controller before ->update() when a price change reason is supplied.
     * Not persisted; only tapped into the activity log entry (CODE_QUALITY_STANDARDS.md §5.3.4).
     */
    public ?string $priceChangeReason = null;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['product_id', 'supplier_id', 'supplier_sku', 'price_minor', 'currency_code'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function tapActivity(Activity $activity, string $eventName): void
    {
        if (!empty($this->priceChangeReason)) {
            $activity->properties = $activity->properties->put('reason', $this->priceChangeReason);
        }
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }
}
