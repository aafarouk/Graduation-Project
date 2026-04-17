import apiClient from './client';
import type { CompressionResponse } from './types';

export async function compressImage(
  file: File,
  k: number,
  colorMode: string,
  signal?: AbortSignal
): Promise<CompressionResponse> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('k', k.toString());
  formData.append('color_mode', colorMode);

  const response = await apiClient.post<CompressionResponse>(
    '/api/v1/compress',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      signal,
    }
  );
  return response.data;
}
