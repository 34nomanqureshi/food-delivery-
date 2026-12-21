import { createSlice } from '@reduxjs/toolkit';
import { tokenStorage } from '../../utils/storage';

const locationSlice = createSlice({
  name: 'location',
  initialState: tokenStorage.getLocation(),
  reducers: {
    setLocation: (state, action) => {
      state.city = action.payload.city || state.city;
      state.area = action.payload.area || state.area;
      tokenStorage.setLocation({ city: state.city, area: state.area });
    },
  },
});

export const { setLocation } = locationSlice.actions;
export default locationSlice.reducer;
