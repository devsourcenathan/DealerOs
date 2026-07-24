<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class ApiKey extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'name',
        'key_hash',
        'key_prefix',
        'last_used_at',
    ];

    protected $casts = [
        'last_used_at' => 'datetime',
    ];

    protected $hidden = [
        'key_hash',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * @return array{model: self, raw_key: string} The raw key is only ever available
     * here, at creation time — only its hash is persisted (same principle as password
     * storage). The caller must show it to the user once and never log it.
     */
    public static function generate(int $organizationId, ?string $name = null): array
    {
        $rawKey = 'dos_'.Str::random(40);

        $model = self::create([
            'organization_id' => $organizationId,
            'name' => $name,
            'key_hash' => hash('sha256', $rawKey),
            'key_prefix' => substr($rawKey, 0, 12),
        ]);

        return ['model' => $model, 'raw_key' => $rawKey];
    }

    public static function findByRawKey(string $rawKey): ?self
    {
        return self::where('key_hash', hash('sha256', $rawKey))->first();
    }
}
