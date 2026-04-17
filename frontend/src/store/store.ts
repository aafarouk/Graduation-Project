import { configureStore } from '@reduxjs/toolkit';
import compressionReducer from './compressionSlice';
import denoisingReducer from './denoisingSlice';

export const store = configureStore({
  reducer: {
    compression: compressionReducer,
    denoising: denoisingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
