import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  getStoredToken,
  onUnauthorized,
  setStoredToken,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [authEnabled, setAuthEnabled] = useState(true);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(() => {
    setStoredToken(null);
    setAdmin(null);
  }, []);

  useEffect(() => {
    onUnauthorized(() => {
      logout();
    });
  }, [logout]);

  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      try {
        const health = await authApi.health();
        if (!active) return;

        const isEnabled = health?.authEnabled !== false;
        setAuthEnabled(isEnabled);

        if (!isEnabled) {
          const meRes = await authApi.me();
          if (active) setAdmin(meRes.admin);
          return;
        }

        const token = getStoredToken();
        if (!token) return;

        const meRes = await authApi.me();
        if (active) setAdmin(meRes.admin);
      } catch {
        setStoredToken(null);
        if (active) setAdmin(null);
      } finally {
        if (active) setInitializing(false);
      }
    }

    bootstrapAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    setStoredToken(res.token);
    setAdmin(res.admin);
    return res;
  };

  const register = async (details) => {
    const res = await authApi.register(details);
    setStoredToken(res.token);
    setAdmin(res.admin);
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        authEnabled,
        initializing,
        isAuthenticated: Boolean(admin),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
