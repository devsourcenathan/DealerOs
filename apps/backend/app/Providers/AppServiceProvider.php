<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;
use App\Models\User;
use App\Services\AI\AIContentGeneratorInterface;
use App\Services\AI\NullAIProvider;
use Spatie\Activitylog\Models\Activity;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(AIContentGeneratorInterface::class, function () {
            // Only the "null" (disabled) driver exists today. To add a real
            // provider: implement AIContentGeneratorInterface and match its
            // driver name here — config('ai.driver') is already read from
            // AI_PROVIDER in .env.
            return match (config('ai.driver')) {
                default => new NullAIProvider(),
            };
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('viewPulse', function (?User $user = null) {
            if (!$user) return false;
            
            // Requis par Spatie Permission en mode Multi-Tenant
            if ($user->organization_id) {
                setPermissionsTeamId($user->organization_id);
            }
            
            return $user->hasRole('owner') || $user->hasRole('admin');
        });

        ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
            return config('app.frontend_url')."/password-reset/$token?email={$notifiable->getEmailForPasswordReset()}";
        });

        // spatie/laravel-activitylog has no concept of "organization" — every logged
        // activity is tagged here so it can be scoped per-organization when read back
        // (ActivityLogController, price history, etc.), regardless of which model logged it.
        Activity::creating(function (Activity $activity) {
            if ($activity->organization_id) {
                return;
            }

            if ($activity->causer instanceof User && $activity->causer->organization_id) {
                $activity->organization_id = $activity->causer->organization_id;
                return;
            }

            if ($activity->subject && isset($activity->subject->organization_id)) {
                $activity->organization_id = $activity->subject->organization_id;
            }
        });
    }
}
