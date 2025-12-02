import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('jarvis_token') || null);
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('jarvis_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('jarvis_token', token);
    else localStorage.removeItem('jarvis_token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('jarvis_user', JSON.stringify(user));
    else localStorage.removeItem('jarvis_user');
  }, [user]);

  const login = async ({ email, password }) => {
    const res = await api.login(email, password);
    if (res.token) {
      setToken(res.token);
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error || 'login failed' };
  };

  const signup = async ({ email, password, role }) => {
    const res = await api.signup(email, password, role);
    if (res.token) {
      setToken(res.token);
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error || 'signup failed' };
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = { token, user, login, signup, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
