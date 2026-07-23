<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Jobs\CleanupOrphanMediaJob;

class DispatchCleanupOrphanMediaCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:dispatch-media-cleanup';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Dispatch the job to cleanup orphan media';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Dispatching CleanupOrphanMediaJob...');
        CleanupOrphanMediaJob::dispatch();
        $this->info('Job dispatched to the queue.');
    }
}
