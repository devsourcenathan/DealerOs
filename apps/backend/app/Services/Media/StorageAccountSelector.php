<?php

namespace App\Services\Media;

use App\Models\StorageAccount;
use Illuminate\Support\Facades\Cache;
use RuntimeException;

class StorageAccountSelector
{
    public function __construct(protected CircuitBreaker $circuitBreaker)
    {
    }

    /**
     * Select the best active storage account based on priority and weighted round-robin.
     */
    public function select(): StorageAccount
    {
        // Get all accounts that are not disabled, ordered by priority
        $accounts = StorageAccount::where('status', '!=', 'disabled')
            ->orderBy('priority', 'desc')
            ->get();

        if ($accounts->isEmpty()) {
            throw new RuntimeException("No active storage accounts configured.");
        }

        // Check recovery for degraded accounts
        foreach ($accounts as $account) {
            $this->circuitBreaker->checkRecovery($account);
        }

        // Filter only active accounts
        $activeAccounts = $accounts->where('status', 'active');

        if ($activeAccounts->isEmpty()) {
            throw new RuntimeException("All storage accounts are currently degraded or disabled.");
        }

        // Weighted Round-Robin logic using an atomic counter
        $totalWeight = $activeAccounts->sum('weight');
        $counter = Cache::increment('storage_account_selector_counter');
        
        $target = $counter % $totalWeight;
        
        $currentWeight = 0;
        foreach ($activeAccounts as $account) {
            $currentWeight += $account->weight;
            if ($target < $currentWeight) {
                return $account;
            }
        }

        return $activeAccounts->first(); // Fallback
    }
}
