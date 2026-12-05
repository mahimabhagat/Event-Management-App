import { createSlice } from '@reduxjs/toolkit';
import * as eventService from '../services/eventService';
import * as organizerService from '../services/organizerService';
import type { AttendeeList, EventItem, EventPayload, LoadStatus } from '../types';
import { toApiError } from '../utils/apiError';
import { loggedOut } from './authSlice';
import { createAppAsyncThunk } from './createAppAsyncThunk';

interface OrganizerState {
  myEvents: {
    items: EventItem[];
    status: LoadStatus;
    error: string | null;
  };
  attendees: {
    data: AttendeeList | null;
    status: LoadStatus;
    error: string | null;
  };
}

const initialState: OrganizerState = {
  myEvents: { items: [], status: 'idle', error: null },
  attendees: { data: null, status: 'idle', error: null },
};

export const fetchMyEvents = createAppAsyncThunk('organizer/fetchMyEvents', async (_: void, { rejectWithValue }) => {
  try {
    return await organizerService.getMyEvents();
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const fetchAttendees = createAppAsyncThunk('organizer/fetchAttendees', async (eventId: number, { rejectWithValue }) => {
  try {
    return await organizerService.getAttendees(eventId);
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const createEvent = createAppAsyncThunk('organizer/createEvent', async (payload: EventPayload, { rejectWithValue }) => {
  try {
    return await eventService.createEvent(payload);
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const updateEvent = createAppAsyncThunk(
  'organizer/updateEvent',
  async ({ id, payload }: { id: number; payload: EventPayload }, { rejectWithValue }) => {
    try {
      return await eventService.updateEvent(id, payload);
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const cancelEvent = createAppAsyncThunk('organizer/cancelEvent', async (id: number, { rejectWithValue }) => {
  try {
    return await eventService.cancelEvent(id);
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

const organizerSlice = createSlice({
  name: 'organizer',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyEvents.pending, (state) => {
        state.myEvents.status = 'loading';
        state.myEvents.error = null;
      })
      .addCase(fetchMyEvents.fulfilled, (state, { payload }) => {
        state.myEvents.status = 'succeeded';
        state.myEvents.items = payload;
      })
      .addCase(fetchMyEvents.rejected, (state, { payload }) => {
        state.myEvents.status = 'failed';
        state.myEvents.error = payload?.message ?? 'Could not load your events';
      })

      .addCase(fetchAttendees.pending, (state, { meta }) => {
        state.attendees.status = 'loading';
        state.attendees.error = null;
        if (state.attendees.data?.event.id !== meta.arg) state.attendees.data = null;
      })
      .addCase(fetchAttendees.fulfilled, (state, { payload }) => {
        state.attendees.status = 'succeeded';
        state.attendees.data = payload;
      })
      .addCase(fetchAttendees.rejected, (state, { payload }) => {
        state.attendees.status = 'failed';
        state.attendees.error = payload?.message ?? 'Could not load attendees';
      })

      .addCase(loggedOut, () => initialState);
  },
});

export default organizerSlice.reducer;
