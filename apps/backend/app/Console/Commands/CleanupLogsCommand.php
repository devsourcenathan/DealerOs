<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Spatie\Activitylog\Models\Activity;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class CleanupLogsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:cleanup-logs';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Cleanup old activity logs and notifications according to retention policy';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting log cleanup...');

        // 1. Retention: 90 days for activity log
        $activityLogThreshold = Carbon::now()->subDays(90);
        $deletedActivities = Activity::where('created_at', '<', $activityLogThreshold)->delete();
        $this->info("Deleted {$deletedActivities} activity logs older than 90 days.");

        // 2. Retention: 30 days for READ database notifications
        $notificationThreshold = Carbon::now()->subDays(30);
        $deletedNotifications = DB::table('notifications')
            ->whereNotNull('read_at')
            ->where('read_at', '<', $notificationThreshold)
            ->delete();
        
        $this->info("Deleted {$deletedNotifications} read notifications older than 30 days.");

        $this->info('Cleanup finished successfully.');
    }
}
