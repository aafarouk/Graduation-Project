import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface DenoisingState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  originalMetadata: {
    filename: string;
    duration: number;
    sampleRate: number;
    size: number;
  } | null;
  denoisedMetadata: {
    wavelet: string;
    level: number;
    threshold: number;
    snrImprovement: number;
    coefficientsZeroed: number;
    processingTime: number;
  } | null;
  error: string | null;
}

const initialState: DenoisingState = {
  status: 'idle',
  originalMetadata: null,
  denoisedMetadata: null,
  error: null,
};

const denoisingSlice = createSlice({
  name: 'denoising',
  initialState,
  reducers: {
    setOriginalMetadata(state, action: PayloadAction<DenoisingState['originalMetadata']>) {
      state.originalMetadata = action.payload;
      state.denoisedMetadata = null;
      state.error = null;
      state.status = 'idle';
    },
    setProcessing(state) {
      state.status = 'processing';
      state.error = null;
    },
    setDenoisedMetadata(state, action: PayloadAction<DenoisingState['denoisedMetadata']>) {
      state.denoisedMetadata = action.payload;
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
  setDenoisedMetadata,
  setError,
  reset,
} = denoisingSlice.actions;

export default denoisingSlice.reducer;
