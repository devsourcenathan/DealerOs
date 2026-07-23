<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\Media\StorageAccountSelector;
use App\Services\Media\S3Adapter;
use App\Services\Media\CircuitBreaker;
use App\Models\StorageAccount;
use App\Models\Organization;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class MediaController extends Controller
{
    public function __construct(
        protected StorageAccountSelector $selector,
        protected S3Adapter $adapter,
        protected CircuitBreaker $circuitBreaker
    ) {}

    /**
     * POST /api/organization/media/presign
     */
    public function presign(Request $request)
    {
        $request->validate([
            'filename'  => 'required|string',
            'mime_type' => 'required|string',
            'size'      => 'required|integer|max:104857600', // max 100MB
        ]);

        try {
            $account = $this->selector->select();
        } catch (\Exception $e) {
            return response()->json(['message' => 'No storage accounts available.'], 503);
        }

        $key = Str::uuid()->toString() . '-' . time() . '-' . Str::slug($request->filename);

        try {
            $this->adapter->setAccount($account);
            $url = $this->adapter->getPresignedUploadUrl($key, $request->mime_type, $request->size, 15);
            
            return response()->json([
                'url' => $url,
                'key' => $key,
                'storage_account_id' => $account->id,
            ]);
        } catch (\Exception $e) {
            Log::error("Presign generation failed: " . $e->getMessage());
            $this->circuitBreaker->markDegraded($account);
            return response()->json(['message' => 'Failed to generate upload URL.'], 500);
        }
    }

    /**
     * POST /api/organization/media/confirm
     */
    public function confirm(Request $request)
    {
        $request->validate([
            'key' => 'required|string',
            'storage_account_id' => 'required|exists:storage_accounts,id',
            'checksum' => 'nullable|string',
            'model_type' => 'required|string', // e.g., App\Models\User
            'model_id'   => 'required|integer',
            'collection' => 'required|string',
        ]);

        $account = StorageAccount::findOrFail($request->storage_account_id);
        
        try {
            $this->adapter->setAccount($account);
            $metadata = $this->adapter->headObject($request->key);
        } catch (\Exception $e) {
            $this->circuitBreaker->markDegraded($account);
            return response()->json(['message' => 'Failed to verify file on storage provider.'], 500);
        }

        if (!$metadata) {
            return response()->json(['message' => 'File not found on storage.'], 404);
        }

        // Verify size or checksum if strictly needed
        // $metadata['size'], $metadata['mime'], $metadata['etag']

        // Find the target model to attach media to
        $modelClass = $request->model_type;
        $model = $modelClass::findOrFail($request->model_id);

        // Attach using spatie/laravel-medialibrary
        // Since we upload directly, we must use addMediaFromUrl or manually create the Media record
        // The most robust way without downloading is to create the Media record manually,
        // as the file is already in the right place.

        $mediaClass = config('media-library.media_model');
        
        $media = new $mediaClass();
        $media->model_type = $modelClass;
        $media->model_id = $model->id;
        $media->uuid = Str::uuid();
        $media->collection_name = $request->collection;
        $media->name = basename($request->key);
        $media->file_name = basename($request->key);
        $media->mime_type = $metadata['mime'];
        $media->size = $metadata['size'];
        $media->disk = 's3'; // We might map this dynamically based on account
        $media->storage_account_id = $account->id;
        $media->checksum = $request->checksum ?? $metadata['etag'];
        $media->manipulations = [];
        $media->custom_properties = [];
        $media->generated_conversions = [];
        $media->responsive_images = [];
        $media->save();

        return response()->json(['message' => 'Media confirmed successfully.', 'media' => $media], 201);
    }
}
