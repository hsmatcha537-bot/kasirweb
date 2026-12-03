import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('kasir_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/profile');
      if (res?.data) {
        setUser(res.data);
        if (res.data.stores) {
          setStore(res.data.stores);
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res?.data?.token) {
      localStorage.setItem('kasir_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      if (res.data.store) {
        setStore(res.data.store);
      }
      return res.data;
    }
    throw new Error('Token tidak diterima dari server');
  };

  const logout = () => {
    localStorage.removeItem('kasir_token');
    setToken(null);
    setUser(null);
    setStore(null);
  };

  const updateStoreState = (updatedStore) => {
    setStore(updatedStore);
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
