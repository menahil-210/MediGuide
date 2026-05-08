import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchAdminAnalytics } from '../../services/adminService';

export const loadAdminAnalytics = createAsyncThunk('admin/loadAnalytics', fetchAdminAnalytics);

const initialState = {
  analytics: null,
  status: 'idle',
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminAnalytics.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadAdminAnalytics.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.analytics = action.payload;
      })
      .addCase(loadAdminAnalytics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export default adminSlice.reducer;
