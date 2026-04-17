export interface CompressionResponse {
  compressed_image: string;
  original_dimensions: number[];
  original_rank: number;
  target_rank: number;
  compression_ratio: number;
  psnr_db: number;
  processing_time_ms: number;
  original_size_bytes: number;
  compressed_size_bytes: number;
  file_size_ratio: number;
  svd_metadata: {
    singular_values_retained: number;
    energy_preserved_percent: number;
    singular_values: number[];
  };
}

export interface DenoisingResponse {
  denoised_audio: string;
  sample_rate: number;
  duration_seconds: number;
  wavelet_used: string;
  decomposition_level: number;
  threshold_applied: number;
  snr_improvement_db: number;
  processing_time_ms: number;
  coefficients_zeroed_percent: number;
}
