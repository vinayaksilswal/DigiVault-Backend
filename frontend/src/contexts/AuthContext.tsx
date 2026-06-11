import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { apiClient } from '../lib/apiClient';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    isAdmin: false,
  });

  // Restore session on mount by checking for stored JWT token
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('dv_token');
      if (token) {
        try {
          const user = await apiClient.get<User>('/auth/me');
          setState({
            user,
            isLoading: false,
            isAuthenticated: true,
            isAdmin: user.role === 'admin',
          });
          return;
        } catch (e) {
          // Stale or expired token
          localStorage.removeItem('dv_token');
          localStorage.removeItem('dv_session');
        }
      }
      setState((s) => ({ ...s, isLoading: false }));
    };
    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await apiClient.post<{ accessToken: string; tokenType: string; user: User }>('/auth/login', {
        email,
        password,
      });
      localStorage.setItem('dv_token', res.accessToken);
      localStorage.setItem('dv_session', res.user.id);
      
      setState({
        user: res.user,
        isLoading: false,
        isAuthenticated: true,
        isAdmin: res.user.role === 'admin',
      });
      return { success: true, role: res.user.role };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed.' };
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const res = await apiClient.post<{ accessToken: string; tokenType: string; user: User }>('/auth/signup', {
        name,
        email,
        password,
      });
      localStorage.setItem('dv_token', res.accessToken);
      localStorage.setItem('dv_session', res.user.id);

      setState({
        user: res.user,
        isLoading: false,
        isAuthenticated: true,
        isAdmin: res.user.role === 'admin',
      });
      return { success: true, role: res.user.role };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed.' };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('dv_token');
    localStorage.removeItem('dv_session');
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
    });
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      const res = await apiClient.post<{ success: boolean; message: string }>('/auth/reset-password', { email });
      return { success: true, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message || 'No account found with this email.' };
    }
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    if (!state.user) return;
    try {
      const updated = await apiClient.put<User>('/auth/me', data);
      setState((s) => ({ ...s, user: updated }));
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout, resetPassword, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
