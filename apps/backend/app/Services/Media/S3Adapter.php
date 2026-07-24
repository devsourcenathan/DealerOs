<?php

namespace App\Services\Media;

use App\Models\StorageAccount;
use Aws\S3\S3Client;
use Aws\Exception\AwsException;
use Illuminate\Support\Facades\Log;

class S3Adapter implements ObjectStorageInterface
{
    protected ?StorageAccount $account = null;
    protected ?S3Client $client = null;

    public function setAccount(StorageAccount $account): self
    {
        $this->account = $account;
        
        // Retrieve credentials from config based on secret_reference
        $config = config($account->secret_reference);
        
        if (!$config) {
            throw new \RuntimeException("Configuration not found for secret_reference: {$account->secret_reference}");
        }

        $this->client = new S3Client([
            'version' => 'latest',
            'region'  => $account->region,
            'endpoint' => $account->endpoint,
            'credentials' => [
                'key'    => $config['key'] ?? '',
                'secret' => $config['secret'] ?? '',
            ],
            // 'use_path_style_endpoint' => true // Useful for MinIO
        ]);

        return $this;
    }

    public function getPresignedUploadUrl(string $key, string $mime, int $size, int $expiresInMinutes = 15): string
    {
        $this->ensureConfigured();

        $cmd = $this->client->getCommand('PutObject', [
            'Bucket' => $this->account->bucket,
            'Key'    => $this->buildPath($key),
            'ContentType' => $mime,
            // 'ContentLength' => $size, // S3 Presigned URL doesn't always strictly enforce ContentLength directly via params, but we can set constraints using POST policies. For PUT, we just set ContentType.
        ]);

        $request = $this->client->createPresignedRequest($cmd, "+{$expiresInMinutes} minutes");

        return (string) $request->getUri();
    }

    public function getPresignedReadUrl(string $key, int $expiresInMinutes = 60): string
    {
        $this->ensureConfigured();

        $cmd = $this->client->getCommand('GetObject', [
            'Bucket' => $this->account->bucket,
            'Key'    => $this->buildPath($key),
        ]);

        $request = $this->client->createPresignedRequest($cmd, "+{$expiresInMinutes} minutes");

        return (string) $request->getUri();
    }

    public function headObject(string $key): ?array
    {
        $this->ensureConfigured();

        try {
            $result = $this->client->headObject([
                'Bucket' => $this->account->bucket,
                'Key'    => $this->buildPath($key),
            ]);

            return [
                'size' => $result['ContentLength'],
                'mime' => $result['ContentType'],
                'etag' => str_replace('"', '', $result['ETag']), // Checksum representation
            ];
        } catch (AwsException $e) {
            if ($e->getAwsErrorCode() === 'NotFound') {
                return null;
            }
            
            Log::error("S3 HeadObject Error: " . $e->getMessage());
            throw $e;
        }
    }

    protected function buildPath(string $key): string
    {
        return $this->account->prefix ? trim($this->account->prefix, '/') . '/' . $key : $key;
    }

    protected function ensureConfigured(): void
    {
        if (!$this->account || !$this->client) {
            throw new \LogicException('Storage account not configured on S3Adapter.');
        }
    }
}
