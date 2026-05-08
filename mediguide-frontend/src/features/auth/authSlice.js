import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  clearSession,
  fetchCurrentUser,
  getStoredSession,
  loginUser,
  registerUser,
  saveHealthProfile,
} from '../../services/authService';
import { runAiRecommendations } from '../ai/aiSlice';

const storedSession = getStoredSession();

export const register = createAsyncThunk('auth/register', registerUser);
export const login = createAsyncThunk('auth/login', loginUser);
export const loadCurrentUser = createAsyncThunk('auth/loadCurrentUser', fetchCurrentUser);
export const updateHealthProfile = createAsyncThunk('auth/updateHealthProfile', saveHealthProfile);

const initialState = {
  user: storedSession.user,
  accessToken: storedSession.accessToken,
  refreshToken: storedSession.refreshToken,
  role: storedSession.user?.role || 'patient',
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.role = action.payload.user?.role ?? 'patient';
      state.error = null;
    },
    signOut(state) {
      clearSession();
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.role = 'patient';
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.role = action.payload.user.role;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.role = action.payload.user.role;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.role = action.payload.role;
      })
      .addCase(updateHealthProfile.pending, (state) => {
        state.status = 'saving';
        state.error = null;
      })
      .addCase(updateHealthProfile.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
        state.role = action.payload.role;
      })
      .addCase(updateHealthProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(runAiRecommendations.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.user = action.payload.user;
          state.role = action.payload.user.role;
          localStorage.setItem('mediguide-user', JSON.stringify(action.payload.user));
        }
      });
  },
});

export const { setCredentials, signOut } = authSlice.actions;
export default authSlice.reducer;
