import apiClient from './client';
import type { DenoisingResponse } from './types';

export async function denoiseAudio(
  file: File,
  wavelet: string,
  threshold: number,
  level: number,
  signal?: AbortSignal
): Promise<DenoisingResponse> {
  const formData = new FormData();
  formData.append('audio', file);
  formData.append('wavelet', wavelet);
  formData.append('threshold', threshold.toString());
  formData.append('level', level.toString());

  const response = await apiClient.post<DenoisingResponse>(
    '/api/v1/denoise',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      signal,
    }
  );
  return response.data;
}
