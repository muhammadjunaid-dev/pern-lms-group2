import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

/**
 * Provides authentication state (user, token, loading) and actions
 * (login, register, logout) across the React application.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  // Restore session on initial mount if a JWT exists in localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) return undefined;

    let isMounted = true;

    const restoreSession = async () => {
      try {
        const response = await api.get('/auth/me');
        if (isMounted) {
          setUser(response.data.data.user);
        }
      } catch {
        // Clear expired or invalid token cleanly
        localStorage.removeItem('token');
        if (isMounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const persistAuthSession = useCallback((nextToken, nextUser) => {
    // TODO(security): Replace localStorage token persistence with HttpOnly cookie auth in production
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      const { token: nextToken, user: nextUser } = response.data.data;
      persistAuthSession(nextToken, nextUser);
      return response.data.data;
    },
    [persistAuthSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await api.post('/auth/register', payload);
      const { token: nextToken, user: nextUser } = response.data.data;
      persistAuthSession(nextToken, nextUser);
      return response.data.data;
    },
    [persistAuthSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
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
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
