import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  checkDrugInteractions,
  getDrugDetail,
  searchDrugs,
} from '../../services/drugService';

const storedCabinet = localStorage.getItem('mediguide-cabinet');

export const searchDrugLabels = createAsyncThunk('medicines/searchDrugLabels', searchDrugs);
export const loadDrugDetail = createAsyncThunk('medicines/loadDrugDetail', getDrugDetail);
export const runInteractionCheck = createAsyncThunk(
  'medicines/runInteractionCheck',
  checkDrugInteractions,
);

const initialState = {
  cabinet: storedCabinet ? JSON.parse(storedCabinet) : [],
  interactions: [],
  interactionResult: null,
  recentSearches: [],
  searchResults: [],
  selectedDrug: null,
  status: 'idle',
  detailStatus: 'idle',
  interactionStatus: 'idle',
  error: null,
};

const medicinesSlice = createSlice({
  name: 'medicines',
  initialState,
  reducers: {
    addRecentSearch(state, action) {
      state.recentSearches = [
        action.payload,
        ...state.recentSearches.filter((item) => item !== action.payload),
      ].slice(0, 8);
    },
    addToCabinet(state, action) {
      const medicine = action.payload;
      const name = medicine.brandName || medicine.genericName || medicine.name;
      const exists = state.cabinet.some((item) => item.name.toLowerCase() === name.toLowerCase());

      if (!exists) {
        state.cabinet.push({
          id: medicine.id || name,
          name,
          genericName: medicine.genericName || '',
          rxOtc: medicine.rxOtc || 'Rx',
        });
        localStorage.setItem('mediguide-cabinet', JSON.stringify(state.cabinet));
      }
    },
    removeFromCabinet(state, action) {
      state.cabinet = state.cabinet.filter((item) => item.id !== action.payload);
      localStorage.setItem('mediguide-cabinet', JSON.stringify(state.cabinet));
    },
    clearDrugError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchDrugLabels.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(searchDrugLabels.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.searchResults = action.payload;
      })
      .addCase(searchDrugLabels.rejected, (state, action) => {
        state.status = 'failed';
        state.searchResults = [];
        state.error = action.error.message;
      })
      .addCase(loadDrugDetail.pending, (state) => {
        state.detailStatus = 'loading';
        state.selectedDrug = null;
        state.error = null;
      })
      .addCase(loadDrugDetail.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.selectedDrug = action.payload;
      })
      .addCase(loadDrugDetail.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.error = action.error.message;
      })
      .addCase(runInteractionCheck.pending, (state) => {
        state.interactionStatus = 'loading';
        state.interactionResult = null;
        state.error = null;
      })
      .addCase(runInteractionCheck.fulfilled, (state, action) => {
        state.interactionStatus = 'succeeded';
        state.interactionResult = action.payload;
        state.interactions = action.payload.interactions;
      })
      .addCase(runInteractionCheck.rejected, (state, action) => {
        state.interactionStatus = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { addRecentSearch, addToCabinet, clearDrugError, removeFromCabinet } =
  medicinesSlice.actions;
export default medicinesSlice.reducer;
