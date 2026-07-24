<?php

namespace App\Http\Resources;

use App\Models\StorageAccount;
use App\Services\Media\S3Adapter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'collection_name' => $this->collection_name,
            'name' => $this->name,
            'file_name' => $this->file_name,
            'mime_type' => $this->mime_type,
            'size' => $this->size,
            'url' => $this->resolveUrl(),
        ];
    }

    protected function resolveUrl(): ?string
    {
        if (!$this->storage_account_id) {
            return null;
        }

        $account = StorageAccount::find($this->storage_account_id);
        if (!$account) {
            return null;
        }

        try {
            return app(S3Adapter::class)->setAccount($account)->getPresignedReadUrl($this->file_name);
        } catch (\Throwable $e) {
            Log::error('Media read URL generation failed', [
                'media_id' => $this->id,
                'storage_account_id' => $account->id,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }
}
