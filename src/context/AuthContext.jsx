import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const readStoredJson = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('kasir_token') || null);
  const [user, setUser] = useState(() => (localStorage.getItem('kasir_token') ? readStoredJson('kasir_user') : null));
  const [store, setStore] = useState(() => (localStorage.getItem('kasir_token') ? readStoredJson('kasir_store') : null));
  const [loading, setLoading] = useState(() => {
    const hasToken = !!localStorage.getItem('kasir_token');
    const hasCachedUser = !!readStoredJson('kasir_user');
    return hasToken && !hasCachedUser;
  });

  const skipNextProfileFetch = useRef(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    if (skipNextProfileFetch.current) {
      skipNextProfileFetch.current = false;
      setLoading(false);
      return;
    }

    loadProfile();
  }, [token]);

  const loadProfile = async () => {
    const hasCachedUser = !!readStoredJson('kasir_user');
    try {
      if (!hasCachedUser) {
        setLoading(true);
      }
      const res = await api.get('/auth/profile');
      if (res?.data) {
        setUser(res.data);
        localStorage.setItem('kasir_user', JSON.stringify(res.data));
        if (res.data.stores) {
          setStore(res.data.stores);
          localStorage.setItem('kasir_store', JSON.stringify(res.data.stores));
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      // Hanya logout jika token benar-benar ditolak server (401/403)
      if (err?.status === 401 || err?.status === 403) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res?.data?.token) {
      skipNextProfileFetch.current = true;
      localStorage.setItem('kasir_token', res.data.token);
      localStorage.setItem('kasir_user', JSON.stringify(res.data.user));
      if (res.data.store) {
        localStorage.setItem('kasir_store', JSON.stringify(res.data.store));
      } else {
        localStorage.removeItem('kasir_store');
      }
      setToken(res.data.token);
      setUser(res.data.user);
      setStore(res.data.store || null);
      return res.data;
    }
    throw new Error('Token tidak diterima dari server');
  };

  const logout = () => {
    localStorage.removeItem('kasir_token');
    localStorage.removeItem('kasir_user');
    localStorage.removeItem('kasir_store');
    setToken(null);
    setUser(null);
    setStore(null);
  };

  const updateStoreState = (updatedStore) => {
    setStore(updatedStore);
    if (updatedStore) {
      localStorage.setItem('kasir_store', JSON.stringify(updatedStore));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        store,
        token,
        loading,
        login,
        logout,
        loadProfile,
        updateStoreState,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
