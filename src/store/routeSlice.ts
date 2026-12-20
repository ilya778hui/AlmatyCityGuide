import { createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Place } from '../types';
import type { RootState } from './index';

export interface RouteState {
  places: Place[];
  sortByRating: boolean;
}

export const initialState: RouteState = {
  places: [],
  sortByRating: false,
};

const routeSlice = createSlice({
  name: 'route',
  initialState,
  reducers: {
    addPlace(state, action: PayloadAction<Place>) {
      const exists = state.places.some((p) => p.id === action.payload.id);
      if (!exists) {
        state.places.push(action.payload);
      }
    },
    removePlace(state, action: PayloadAction<string>) {
      state.places = state.places.filter((p) => p.id !== action.payload);
    },
    toggleSortByRating(state) {
      state.sortByRating = !state.sortByRating;
    },
    setRoute(state, action: PayloadAction<Place[]>) {
      state.places = action.payload;
    },
    // Восстановление сохранённого состояния при запуске приложения
    hydrateRoute(state, action: PayloadAction<RouteState>) {
      state.places = action.payload.places;
      state.sortByRating = action.payload.sortByRating;
    },
    clearRoute(state) {
      state.places = [];
    },
  },
});

export const {
  addPlace,
  removePlace,
  toggleSortByRating,
  setRoute,
  hydrateRoute,
  clearRoute,
} = routeSlice.actions;

export default routeSlice.reducer;

// Селекторы
const selectRouteState = (state: RootState): RouteState => state.route;

export const selectRoutePlaces = createSelector([selectRouteState], (route) =>
  route.sortByRating
    ? [...route.places].sort((a, b) => b.rating - a.rating)
    : route.places
);

export const selectSortByRating = (state: RootState): boolean =>
  state.route.sortByRating;

export const selectIsInRoute =
  (placeId: string) =>
  (state: RootState): boolean =>
    state.route.places.some((p) => p.id === placeId);