import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import AuthService from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const user = await AuthService.getCurrentUser();
      setCurrentUser(user);
    } catch (err) {
      console.error('Failed to fetch user profile', err);
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // On mount, check if token exists and load user
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      AuthService.setToken(token);
      refreshProfile();
    } else {
      setLoading(false);
    }
  }, [refreshProfile]);

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError('');
      await AuthService.login(email, password);
      await refreshProfile();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data || err.message || 'Login failed';
      setError(typeof errMsg === 'string' ? errMsg : 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    try {
      setLoading(true);
      setError('');
      await AuthService.register(data);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data || err.message || 'Registration failed';
      setError(typeof errMsg === 'string' ? errMsg : 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    AuthService.logout();
    setCurrentUser(null);
    setError('');
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        error,
        login,
        logout,
        register,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
