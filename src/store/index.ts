import { configureStore } from '@reduxjs/toolkit';
import routeReducer from './routeSlice';
import placesReducer from './placesSlice';
import profileReducer from './profileSlice';

export const store = configureStore({
  reducer: {
    route: routeReducer,
    places: placesReducer,
    profile: profileReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;