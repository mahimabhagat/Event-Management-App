import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ApiError } from '../types';

// every thunk rejects with an ApiError, so components always get { message, fields }
export const createAppAsyncThunk = createAsyncThunk.withTypes<{ rejectValue: ApiError }>();
