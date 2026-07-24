<?php

namespace App\Services\Media;

use App\Models\StorageAccount;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

/**
 * Resolves a public, cacheable URL for a media item — used by the public shop
 * (Blade, no auth) where regenerating a presigned URL on every page view would
 * be wasteful. Not a "real" public URL (still a presigned, expiring S3/R2 URL);
 * making the bucket itself public would need a policy change we can't verify
 * without real S3 credentials, so this is the pragmatic v1 choice.
 */
class PublicMediaUrlResolver
{
    protected const CACHE_MINUTES = 50;
    protected const URL_EXPIRES_MINUTES = 60;

    public static function resolve(Media $media): ?string
    {
        if (!$media->storage_account_id) {
            return null;
        }

        return Cache::remember(
            "public_media_url:{$media->id}",
            now()->addMinutes(self::CACHE_MINUTES),
            function () use ($media) {
                $account = StorageAccount::find($media->storage_account_id);
                if (!$account) {
                    return null;
                }

                try {
                    return app(S3Adapter::class)
                        ->setAccount($account)
                        ->getPresignedReadUrl($media->file_name, self::URL_EXPIRES_MINUTES);
                } catch (\Throwable $e) {
                    Log::error('Public media URL generation failed', [
                        'media_id' => $media->id,
                        'storage_account_id' => $account->id,
                        'error' => $e->getMessage(),
                    ]);

                    return null;
                }
            }
        );
    }
}
