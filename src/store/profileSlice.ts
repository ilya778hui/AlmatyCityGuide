import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './index';

export interface ProfileState {
  name: string;
}

const initialState: ProfileState = {
  name: '',
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setName(state, action: PayloadAction<string>) {
      state.name = action.payload;
    },
    hydrateProfile(state, action: PayloadAction<ProfileState>) {
      state.name = action.payload.name;
    },
  },
});

export const { setName, hydrateProfile } = profileSlice.actions;

export default profileSlice.reducer;

export const selectProfileName = (state: RootState): string => state.profile.name;