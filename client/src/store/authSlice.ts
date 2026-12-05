import { createSlice } from '@reduxjs/toolkit';
import * as authService from '../services/authService';
import type { LoadStatus, SignupRequest, User } from '../types';
import { toApiError } from '../utils/apiError';
import { loadToken } from '../utils/token';
import { createAppAsyncThunk } from './createAppAsyncThunk';

interface AuthState {
  token: string | null;
  user: User | null;
  sessionStatus: LoadStatus;
}

const initialState: AuthState = {
  token: loadToken(),
  user: null,
  sessionStatus: 'idle',
};

export const login = createAppAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await authService.login(email, password);
    } catch (err) {
      return rejectWithValue(toApiError(err));
    }
  },
);

export const signup = createAppAsyncThunk('auth/signup', async (body: SignupRequest, { rejectWithValue }) => {
  try {
    return await authService.signup(body);
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

export const fetchCurrentUser = createAppAsyncThunk('auth/fetchCurrentUser', async (_: void, { rejectWithValue }) => {
  try {
    return await authService.getCurrentUser();
  } catch (err) {
    return rejectWithValue(toApiError(err));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut(state) {
      state.token = null;
      state.user = null;
      state.sessionStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, { payload }) => {
        state.token = payload.token;
        state.user = payload.user;
      })
      .addCase(signup.fulfilled, (state, { payload }) => {
        state.token = payload.token;
        state.user = payload.user;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.sessionStatus = 'loading';
      })
      .addCase(fetchCurrentUser.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.sessionStatus = 'succeeded';
      })
      .addCase(fetchCurrentUser.rejected, (state, { payload }) => {
        state.sessionStatus = 'failed';
        // only drop the token if the server rejected it, not if it's just unreachable
        if (payload?.status === 401) state.token = null;
      });
  },
});

export const { loggedOut } = authSlice.actions;
export default authSlice.reducer;
