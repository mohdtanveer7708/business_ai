import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiHealth, setAiHealth] = useState({ ai_engine: 'fallback', gemini_configured: false });
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setBusiness(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me');
      setUser(data.user);
      setBusiness(data.business);
    } catch {
      setToken('');
      setUser(null);
      setBusiness(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHealth = useCallback(async () => {
    try {
      const h = await apiRequest('/api/health');
      setAiHealth(h);
    } catch {
      // keep default
    }
  }, []);

  useEffect(() => {
    refreshMe();
    fetchHealth();
  }, [refreshMe, fetchHealth]);

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    addToast('Welcome back to MarketMate AI!');
    return data;
  };

  const register = async (name, email, password) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    addToast('Account created! Let’s set up your business.');
    return data;
  };

  const launchDemo = async () => {
    const data = await apiRequest('/api/auth/demo', { method: 'POST' });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    addToast('Live Demo Mode activated with sample business data.', 'info');
    return data;
  };

  const resetDemo = async () => {
    const data = await apiRequest('/api/auth/demo/reset', { method: 'POST' });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    addToast('Demo data reset to clean initial state.');
    return data;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken('');
    setUser(null);
    setBusiness(null);
    addToast('Logged out successfully.', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        setBusiness,
        setUser,
        loading,
        aiHealth,
        toasts,
        addToast,
        dismissToast,
        login,
        register,
        launchDemo,
        resetDemo,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
