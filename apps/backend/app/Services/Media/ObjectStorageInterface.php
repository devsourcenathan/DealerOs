<?php

namespace App\Services\Media;

use App\Models\StorageAccount;

interface ObjectStorageInterface
{
    /**
     * Set the Storage Account configuration to be used for the next operations.
     */
    public function setAccount(StorageAccount $account): self;

    /**
     * Generate a presigned URL for direct upload.
     */
    public function getPresignedUploadUrl(string $key, string $mime, int $size, int $expiresInMinutes = 15): string;

    /**
     * Get object metadata (e.g. to verify if an upload was successful and check size/checksum).
     */
    public function headObject(string $key): ?array;
}
