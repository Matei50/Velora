import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../graphql/auth.js';
import { onUnauthenticated } from '../graphql/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  // Ignore rejections of a token that is no longer in use
  useEffect(
    () => onUnauthenticated((rejectedToken) => {
      setSession((current) => (current?.token === rejectedToken ? null : current));
    }),
    [],
  );

  const login = useCallback(async (input) => {
    const token = await authApi.login(input);
    const user = await authApi.getMe(token);

    setSession({ user, token });
  }, []);

  const register = useCallback((input) => authApi.register(input), []);

  const logout = useCallback(() => setSession(null), []);

  const token = session?.token ?? null;

  const updateProfile = useCallback((profile) => {
    setSession((current) => (
      current?.token === token ? { ...current, user: { ...current.user, profile } } : current
    ));
  }, [token]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token,
      isAuthenticated: session !== null,
      login,
      register,
      logout,
      updateProfile,
    }),
    [session, token, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
