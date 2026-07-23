<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class CleanupOrphanMediaJob implements ShouldQueue
{
    use Queueable;

    public $tries = 3;
    public $backoff = [10, 30, 60];

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Log::info('CleanupOrphanMediaJob started.');

        // Example logic: Find media records that do not have an existing physical file
        // Note: For S3, this might be slow, so normally we would batch or just run on a specific tenant.
        $medias = Media::all();
        $deleted = 0;

        foreach ($medias as $media) {
            // Simplified check: does the model still exist?
            // (A true cleanup might also check if the file exists on S3)
            if (!$media->model) {
                $media->delete();
                $deleted++;
            }
        }

        Log::info("CleanupOrphanMediaJob finished. Deleted {$deleted} orphan media records.");
    }
}
