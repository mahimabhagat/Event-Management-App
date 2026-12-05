import { createSlice } from '@reduxjs/toolkit';
import * as eventService from '../services/eventService';
import type { EventDetail, EventItem, LoadStatus } from '../types';
import { toApiError } from '../utils/apiError';
import { loggedOut } from './authSlice';
import { createAppAsyncThunk } from './createAppAsyncThunk';

interface EventsState {
  upcoming: {
    items: EventItem[];
    status: LoadStatus;
    error: string | null;
  };
  current: {
    data: EventDetail | null;
    status: LoadStatus;
    error: string | null;
    requestId: string | null;
  };
}

const initialState: EventsState = {
  upcoming: { items: [], status: 'idle', error: null },
  current: { data: null, status: 'idle', error: null, requestId: null },
};

export const fetchUpcomingEvents = createAppAsyncThunk('events/fetchUpcoming', async (_: void, { rejectWithValue }) => {
  try {
    return await eventService.getUpcomingEvents();
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const fetchEvent = createAppAsyncThunk('events/fetchOne', async (id: number, { rejectWithValue }) => {
  try {
    return await eventService.getEvent(id);
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUpcomingEvents.pending, (state) => {
        state.upcoming.status = 'loading';
        state.upcoming.error = null;
      })
      .addCase(fetchUpcomingEvents.fulfilled, (state, { payload }) => {
        state.upcoming.status = 'succeeded';
        state.upcoming.items = payload;
      })
      .addCase(fetchUpcomingEvents.rejected, (state, { payload }) => {
        state.upcoming.status = 'failed';
        state.upcoming.error = payload?.message ?? 'Could not load events';
      })

      .addCase(fetchEvent.pending, (state, { meta }) => {
        const { current } = state;
        current.status = 'loading';
        current.error = null;
        current.requestId = meta.requestId;
        // don't flash the previous event while a different one loads
        if (current.data?.id !== meta.arg) current.data = null;
      })
      .addCase(fetchEvent.fulfilled, (state, { payload, meta }) => {
        if (state.current.requestId !== meta.requestId) return; // a newer request is on its way
        state.current.status = 'succeeded';
        state.current.data = payload;
      })
      .addCase(fetchEvent.rejected, (state, { payload, meta }) => {
        if (state.current.requestId !== meta.requestId) return;
        state.current.status = 'failed';
        state.current.error = payload?.message ?? 'Could not load this event';
      })

      // the event page includes the viewer's own registration, so don't keep it around
      .addCase(loggedOut, (state) => {
        state.current = initialState.current;
      });
  },
});

export default eventsSlice.reducer;
