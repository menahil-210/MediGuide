import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { checkSymptoms, generateRecommendations } from '../../services/aiService';

export const runSymptomCheck = createAsyncThunk('ai/runSymptomCheck', checkSymptoms);
export const runAiRecommendations = createAsyncThunk(
  'ai/runAiRecommendations',
  generateRecommendations,
);

const initialState = {
  symptomResults: [],
  symptomSource: null,
  recommendations: null,
  recommendationSource: null,
  disclaimer: '',
  status: 'idle',
  recommendationStatus: 'idle',
  error: null,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    clearAiError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runSymptomCheck.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(runSymptomCheck.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.symptomResults = action.payload.results;
        state.symptomSource = action.payload.source;
        state.disclaimer = action.payload.disclaimer;
      })
      .addCase(runSymptomCheck.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(runAiRecommendations.pending, (state) => {
        state.recommendationStatus = 'loading';
        state.error = null;
      })
      .addCase(runAiRecommendations.fulfilled, (state, action) => {
        state.recommendationStatus = 'succeeded';
        state.recommendations = action.payload.recommendations;
        state.recommendationSource = action.payload.source;
        state.disclaimer = action.payload.disclaimer;
      })
      .addCase(runAiRecommendations.rejected, (state, action) => {
        state.recommendationStatus = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { clearAiError } = aiSlice.actions;
export default aiSlice.reducer;
