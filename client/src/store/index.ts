import { configureStore } from '@reduxjs/toolkit';
import { saveToken } from '../utils/token';
import authReducer from './authSlice';
import eventsReducer from './eventsSlice';
import organizerReducer from './organizerSlice';
import registrationsReducer from './registrationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventsReducer,
    registrations: registrationsReducer,
    organizer: organizerReducer,
  },
});

// the axios interceptor reads the token from localStorage, so keep it in sync
let lastToken = store.getState().auth.token;
store.subscribe(() => {
  const { token } = store.getState().auth;
  if (token !== lastToken) {
    lastToken = token;
    saveToken(token);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
