import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { LoadStatus, Place } from '../types';
import { fetchPlacesFromApi } from '../services/placesApi';
import type { RootState } from './index';

export interface PlacesState {
  items: Place[];
  status: LoadStatus;
  error: string | null;
}

export const initialState: PlacesState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchPlaces = createAsyncThunk<Place[], void, { rejectValue: string }>(
  'places/fetchPlaces',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchPlacesFromApi();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Неизвестная ошибка сети';
      return rejectWithValue(message);
    }
  }
);

const placesSlice = createSlice({
  name: 'places',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlaces.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPlaces.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPlaces.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Не удалось загрузить данные';
      });
  },
});

export default placesSlice.reducer;

export const selectPlaces = (state: RootState): Place[] => state.places.items;
export const selectPlacesStatus = (state: RootState): LoadStatus =>
  state.places.status;
export const selectPlacesError = (state: RootState): string | null =>
  state.places.error;