<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('brand')->nullable();
            $table->string('sku', 100);
            $table->string('status', 20)->default('draft'); // draft | active | archived

            // Money: integer minor units, never floats (CODE_QUALITY_STANDARDS.md §5.3).
            $table->bigInteger('purchase_price_minor')->default(0);
            $table->bigInteger('recommended_price_minor')->nullable();
            $table->bigInteger('selling_price_minor')->default(0);
            $table->bigInteger('cost_minor')->default(0);
            $table->char('currency_code', 3);
            $table->foreign('currency_code')->references('code')->on('currencies')->restrictOnDelete();

            // Dynamic attribute values, validated against the category's attribute schema before write.
            $table->jsonb('attributes')->default('{}');

            $table->timestamps();
            $table->softDeletes();

            $table->unique(['organization_id', 'sku']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
