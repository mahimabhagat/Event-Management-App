import { useCallback } from 'react';
import { loggedOut } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { token, user, sessionStatus } = useAppSelector((state) => state.auth);

  const logout = useCallback(() => {
    dispatch(loggedOut()); // the other slices clear their data on this too
  }, [dispatch]);

  return {
    user,
    // we have a token from last time but haven't confirmed who it belongs to yet
    isRestoringSession: !!token && !user && sessionStatus !== 'failed',
    logout,
  };
}
