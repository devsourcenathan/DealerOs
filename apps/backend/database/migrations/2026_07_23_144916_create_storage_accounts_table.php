<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('storage_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('provider'); // s3, r2
            $table->string('endpoint');
            $table->string('region');
            $table->string('bucket');
            $table->string('prefix')->nullable();
            
            $table->integer('weight')->default(1);
            $table->bigInteger('quota')->nullable(); // In bytes
            
            $table->string('status')->default('active'); // active, degraded, disabled
            $table->integer('priority')->default(0);
            
            $table->timestamp('health_last_checked_at')->nullable();
            
            $table->string('secret_reference'); // e.g. filesystems.disks.r2_main
            
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('storage_accounts');
    }
};
