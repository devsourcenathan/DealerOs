import { useState } from 'react';
import api from '@/lib/api';
import axios from 'axios';

interface PresignResponse {
  url: string;
  key: string;
  storage_account_id: number;
}

interface UploadOptions {
  file: File;
  modelType: string;
  modelId: number;
  collection: string;
  onProgress?: (progress: number) => void;
}

export function useMediaUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async ({ file, modelType, modelId, collection, onProgress }: UploadOptions) => {
    setIsUploading(true);
    setError(null);

    try {
      // 1. Get Presigned URL
      const presignRes = await api.post<PresignResponse>('/api/v1/organization/media/presign', {
        filename: file.name,
        mime_type: file.type,
        size: file.size,
      });

      const { url, key, storage_account_id } = presignRes.data;

      // 2. Direct Upload to S3/R2 (without our auth headers, just pure Axios)
      await axios.put(url, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percentCompleted);
          }
        },
      });

      // 3. Confirm Upload with Backend
      const confirmRes = await api.post('/api/v1/organization/media/confirm', {
        key,
        storage_account_id,
        model_type: modelType,
        model_id: modelId,
        collection,
        checksum: null, // Optional client side checksum
      });

      return confirmRes.data;
    } catch (err: any) {
      console.error('Upload Error:', err);
      setError(err?.response?.data?.message || 'Failed to upload media');
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadFile, isUploading, error };
}
