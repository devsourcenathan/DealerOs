<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Resources\UserResource;
use App\Http\Controllers\Api\Organization\UserController;
use App\Http\Controllers\Api\Organization\RoleController;
use App\Http\Controllers\Api\Organization\SettingsController;
use App\Http\Controllers\Api\Organization\ActivityLogController;
use App\Http\Controllers\Api\Organization\TaxController;
use App\Http\Controllers\Api\Organization\CurrencyController;
use App\Http\Controllers\Api\Organization\PermissionController;
use App\Http\Controllers\Api\Organization\CategoryController;
use App\Http\Controllers\Api\Organization\CategoryAttributeController;
use App\Http\Controllers\Api\Organization\ProductController;
use App\Http\Controllers\Api\Organization\SupplierController;
use App\Http\Controllers\Api\Organization\SupplierContactController;
use App\Http\Controllers\Api\Organization\SupplierProductController;
use App\Http\Controllers\Api\Organization\PriceHistoryController;
use App\Http\Controllers\Api\Organization\DuplicateController;
use App\Http\Controllers\Api\Organization\AIContentController;
use App\Http\Controllers\Api\Organization\DashboardController;
use App\Http\Controllers\Api\Organization\ApiKeyController;
use App\Http\Controllers\Api\Public\PublicProductController;
use App\Http\Controllers\Api\Organization\SocialPublishController;
use App\Http\Controllers\Api\Organization\ClientController;
use App\Http\Controllers\Api\Organization\OrderController;
use App\Http\Controllers\Api\Organization\PaymentController;
use App\Http\Controllers\Api\Organization\InvoiceController;
use App\Http\Controllers\Api\Organization\ExpenseController;
use App\Http\Controllers\Api\Organization\ReportController;
use App\Http\Controllers\Api\Organization\SubscriptionController;
use App\Http\Controllers\Api\Admin\PlanController;
use App\Http\Controllers\Api\Admin\SubscriptionController as AdminSubscriptionController;
use App\Http\Controllers\Api\Admin\SubscriptionPaymentController;
use App\Http\Controllers\Api\Organization\ExtensionController;

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user', function (Request $request) {
        return new UserResource($request->user());
    });

    Route::prefix('v1')->group(function () {
        // Media Routes for Jalon 2.4
        Route::prefix('organization/media')->group(function () {
            Route::post('presign', [\App\Http\Controllers\Api\V1\MediaController::class, 'presign']);
            Route::post('confirm', [\App\Http\Controllers\Api\V1\MediaController::class, 'confirm']);
        });

        // Notifications Routes (Jalon 2.5)
        Route::prefix('organization/notifications')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\V1\NotificationController::class, 'index']);
            Route::patch('read-all', [\App\Http\Controllers\Api\V1\NotificationController::class, 'markAllAsRead']);
            Route::patch('{id}/read', [\App\Http\Controllers\Api\V1\NotificationController::class, 'markAsRead']);
        });
    });

    // Self-service password update
    Route::put('user/password', [\App\Http\Controllers\Auth\PasswordController::class, 'update']);

    // Activity Log Routes (Jalon 2.5)

    Route::prefix('organization')->group(function () {
        Route::get('settings', [SettingsController::class, 'show']);
        Route::put('settings', [SettingsController::class, 'update']);
        
        Route::apiResource('users', UserController::class)->except(['show']);
        Route::apiResource('roles', RoleController::class)->except(['show']);
        Route::apiResource('taxes', TaxController::class)->except(['show']);
        Route::get('currencies', [CurrencyController::class, 'index']);
        Route::get('permissions', [PermissionController::class, 'index']);

        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::post('categories/{category}/attributes', [CategoryAttributeController::class, 'store']);
        Route::put('categories/{category}/attributes/{attribute}', [CategoryAttributeController::class, 'update']);
        Route::delete('categories/{category}/attributes/{attribute}', [CategoryAttributeController::class, 'destroy']);

        // Must be registered before apiResource('products') so 'duplicates' isn't
        // swallowed by the products/{product} wildcard route.
        Route::get('products/duplicates', [DuplicateController::class, 'index']);

        Route::apiResource('products', ProductController::class);
        Route::get('products/{product}/price-history', [PriceHistoryController::class, 'product']);
        Route::post('products/{product}/ai-suggestions', [AIContentController::class, 'generate']);
        Route::post('products/{product}/publish/{channel}', [SocialPublishController::class, 'publish']);

        Route::apiResource('suppliers', SupplierController::class);
        Route::post('suppliers/{supplier}/contacts', [SupplierContactController::class, 'store']);
        Route::put('suppliers/{supplier}/contacts/{contact}', [SupplierContactController::class, 'update']);
        Route::delete('suppliers/{supplier}/contacts/{contact}', [SupplierContactController::class, 'destroy']);

        Route::get('suppliers/{supplier}/products', [SupplierProductController::class, 'index']);
        Route::post('suppliers/{supplier}/products', [SupplierProductController::class, 'store']);
        Route::put('suppliers/{supplier}/products/{productSupplier}', [SupplierProductController::class, 'update']);
        Route::delete('suppliers/{supplier}/products/{productSupplier}', [SupplierProductController::class, 'destroy']);
        Route::get('suppliers/{supplier}/products/{productSupplier}/price-history', [PriceHistoryController::class, 'supplierProduct']);

        Route::get('activity-logs', [ActivityLogController::class, 'index']);
        Route::get('dashboard', [DashboardController::class, 'index']);

        Route::get('api-keys', [ApiKeyController::class, 'index']);
        Route::post('api-keys', [ApiKeyController::class, 'store']);
        Route::delete('api-keys/{apiKey}', [ApiKeyController::class, 'destroy']);

        Route::apiResource('clients', ClientController::class);

        Route::apiResource('orders', OrderController::class)->except(['destroy']);
        Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus']);
        Route::post('orders/{order}/payments', [PaymentController::class, 'store']);
        Route::delete('orders/{order}/payments/{payment}', [PaymentController::class, 'destroy']);

        Route::get('invoices', [InvoiceController::class, 'index']);

        Route::apiResource('expenses', ExpenseController::class)->except(['show']);

        Route::get('reports', [ReportController::class, 'index']);

        Route::get('subscription', [SubscriptionController::class, 'show']);

        Route::get('extensions', [ExtensionController::class, 'index']);
        Route::put('extensions/{extension}', [ExtensionController::class, 'update']);
    });

    // Global Admin Routes
    Route::prefix('admin')->group(function () {
        Route::apiResource('storage-providers', \App\Http\Controllers\Api\Admin\StorageProviderController::class)->except(['show']);

        Route::apiResource('plans', PlanController::class)->except(['show']);

        Route::get('subscriptions', [AdminSubscriptionController::class, 'index']);
        Route::put('subscriptions/{organization}', [AdminSubscriptionController::class, 'update']);
        Route::post('subscriptions/{subscription}/payments', [SubscriptionPaymentController::class, 'store']);
    });
});

// Public read-only API — authenticated via X-Api-Key header (App\Models\ApiKey), not
// Sanctum sessions. Rate-limited to protect against abuse from third-party consumers.
Route::prefix('public/v1/{organization:slug}')->middleware(['public.api.key', 'throttle:60,1'])->group(function () {
    Route::get('products', [PublicProductController::class, 'index']);
    Route::get('products/{product:slug}', [PublicProductController::class, 'show']);
});
