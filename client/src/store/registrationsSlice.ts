import { createSlice } from '@reduxjs/toolkit';
import * as registrationService from '../services/registrationService';
import type { LoadStatus, MyRegistration } from '../types';
import { toApiError } from '../utils/apiError';
import { loggedOut } from './authSlice';
import { createAppAsyncThunk } from './createAppAsyncThunk';

interface RegistrationsState {
  mine: MyRegistration[];
  status: LoadStatus;
  error: string | null;
}

const initialState: RegistrationsState = {
  mine: [],
  status: 'idle',
  error: null,
};

export const fetchMyRegistrations = createAppAsyncThunk('registrations/fetchMine', async (_: void, { rejectWithValue }) => {
  try {
    return await registrationService.getMyRegistrations();
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const registerForEvent = createAppAsyncThunk(
  'registrations/register',
  async (eventId: number, { rejectWithValue }) => {
    try {
      return await registrationService.registerForEvent(eventId);
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const cancelRegistration = createAppAsyncThunk(
  'registrations/cancel',
  async (registrationId: number, { rejectWithValue }) => {
    try {
      return await registrationService.cancelRegistration(registrationId);
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

const registrationsSlice = createSlice({
  name: 'registrations',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyRegistrations.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyRegistrations.fulfilled, (state, { payload }) => {
        state.status = 'succeeded';
        state.mine = payload;
      })
      .addCase(fetchMyRegistrations.rejected, (state, { payload }) => {
        state.status = 'failed';
        state.error = payload?.message ?? 'Could not load your registrations';
      })

      // update the list straight away instead of refetching it
      .addCase(cancelRegistration.fulfilled, (state, { payload }) => {
        const registration = state.mine.find((r) => r.id === payload.id);
        if (registration) {
          registration.status = payload.status;
          registration.canceledAt = payload.canceledAt;
        }
      })

      .addCase(loggedOut, () => initialState);
  },
});

export default registrationsSlice.reducer;
