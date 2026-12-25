import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, clearTokens, getAccessToken, setTokens } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await apiFetch('/auth/me/');
      setUser(me);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (identifier, password) => {
    const res = await apiFetch('/auth/login/', {
      method: 'POST',
      body: { email: identifier, username: identifier, password },
    });
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await apiFetch('/auth/register/', {
      method: 'POST',
      body: payload,
    });
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      if (getAccessToken()) await apiFetch('/auth/logout/', { method: 'POST' });
    } catch {
      // ignore logout network errors
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const updated = await apiFetch('/auth/me/', { method: 'PATCH', body: payload });
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
