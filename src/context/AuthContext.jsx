import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nexusops_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const res = await authService.getMe();
          setUser(res.user);
        } catch (err) {
          console.warn('[Auth] Session expired or invalid, resetting token');
          localStorage.removeItem('nexusops_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    localStorage.setItem('nexusops_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const quickDemoLogin = async (role = 'admin') => {
    const email = role === 'admin' ? 'admin@nexusops.ai' : 'operator@nexusops.ai';
    return await login(email, 'password123');
  };

  const register = async (name, email, password, role = 'operator') => {
    const res = await authService.register(name, email, password, role);
    localStorage.setItem('nexusops_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('nexusops_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        loading,
        login,
        quickDemoLogin,
        register,
        logout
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
