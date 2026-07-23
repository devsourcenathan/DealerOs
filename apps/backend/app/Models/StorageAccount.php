<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class StorageAccount extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'provider',
        'endpoint',
        'region',
        'bucket',
        'prefix',
        'weight',
        'quota',
        'status',
        'priority',
        'health_last_checked_at',
        'secret_reference',
    ];

    protected $casts = [
        'weight' => 'integer',
        'quota' => 'integer',
        'priority' => 'integer',
        'health_last_checked_at' => 'datetime',
    ];
}
