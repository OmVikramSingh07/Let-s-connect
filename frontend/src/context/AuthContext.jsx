import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingInboxCount, setPendingInboxCount] = useState(0);

  const refreshInboxCount = useCallback(async () => {
    if (!getToken()) {
      setPendingInboxCount(0);
      return;
    }
    try {
      const data = await apiRequest('/requests/mine');
      setPendingInboxCount(data.incomingPendingCount || 0);
    } catch {
      // Ignore badge refresh errors
    }
  }, []);

  const loadUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      await refreshInboxCount();
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshInboxCount]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    await refreshInboxCount();
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    setPendingInboxCount(0);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const data = await apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setPendingInboxCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        pendingInboxCount,
        refreshInboxCount,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
