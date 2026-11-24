import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as authApi from '../api/auth';
import { getToken, getStoredUser, setSession, clearSession } from '../api/session';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [initializing, setInitializing] = useState(() => Boolean(getToken()));

  // Restore the session from the stored token on first load.
  useEffect(() => {
    if (!getToken()) {
      setInitializing(false);
      return;
    }

    let active = true;
    authApi
      .getCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) {
          clearSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applySession = useCallback((session) => {
    setSession(session);
    setUser(session.user);
    return session.user;
  }, []);

  const login = useCallback(
    async (credentials) => applySession(await authApi.login(credentials)),
    [applySession]
  );

  const signup = useCallback(
    async (payload) => applySession(await authApi.register(payload)),
    [applySession]
  );

  const loginAsDemo = useCallback(
    async () => applySession(await authApi.demoLogin()),
    [applySession]
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = { user, initializing, login, signup, loginAsDemo, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
