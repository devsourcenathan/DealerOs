<?php

namespace App\Services\Media;

use App\Models\StorageAccount;
use Illuminate\Support\Facades\Cache;

class CircuitBreaker
{
    /**
     * Mark a storage account as degraded for a specific cooldown period.
     */
    public function markDegraded(StorageAccount $account, int $cooldownMinutes = 15): void
    {
        $account->update(['status' => 'degraded']);
        
        Cache::put(
            $this->getCooldownKey($account->id), 
            true, 
            now()->addMinutes($cooldownMinutes)
        );
    }

    /**
     * Check if the account has recovered from its cooldown.
     * If yes, restore its status to active.
     */
    public function checkRecovery(StorageAccount $account): void
    {
        if ($account->status === 'degraded' && !Cache::has($this->getCooldownKey($account->id))) {
            $account->update(['status' => 'active']);
        }
    }

    protected function getCooldownKey(int $accountId): string
    {
        return "storage_account_cooldown:{$accountId}";
    }
}
