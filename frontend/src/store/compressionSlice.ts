import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface CompressionState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  originalMetadata: {
    filename: string;
    width: number;
    height: number;
    size: number;
  } | null;
  compressedMetadata: {
    rank: number;
    ratio: number;
    psnr: number;
    energyPreserved: number;
    processingTime: number;
    singularValues: number[];
    originalSizeKB: number;
    compressedSizeKB: number;
  } | null;
  error: string | null;
}

const initialState: CompressionState = {
  status: 'idle',
  originalMetadata: null,
  compressedMetadata: null,
  error: null,
};

const compressionSlice = createSlice({
  name: 'compression',
  initialState,
  reducers: {
    setOriginalMetadata(state, action: PayloadAction<CompressionState['originalMetadata']>) {
      state.originalMetadata = action.payload;
      state.compressedMetadata = null;
      state.error = null;
      state.status = 'idle';
    },
    setProcessing(state) {
      state.status = 'processing';
      state.error = null;
    },
    setCompressedMetadata(state, action: PayloadAction<CompressionState['compressedMetadata']>) {
      state.compressedMetadata = action.payload;
      state.status = 'success';
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
      state.status = 'error';
    },
    reset(state) {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setOriginalMetadata,
  setProcessing,
  setCompressedMetadata,
  setError,
  reset,
} = compressionSlice.actions;

export default compressionSlice.reducer;
