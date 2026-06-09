import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { UserStore, SessionStore, hashPassword, verifyPassword } from '../lib/datastore';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  resetPassword: (email: string) => { success: boolean; message: string };
  updateProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    isAdmin: false,
  });

  // Restore session on mount
  useEffect(() => {
    const userId = SessionStore.get();
    if (userId) {
      const user = UserStore.getById(userId);
      if (user) {
        setState({
          user,
          isLoading: false,
          isAuthenticated: true,
          isAdmin: user.role === 'admin',
        });
        return;
      }
    }
    setState((s) => ({ ...s, isLoading: false }));
  }, []);

  const login = useCallback((email: string, password: string) => {
    const user = UserStore.getByEmail(email);
    if (!user) return { success: false, error: 'No account found with this email address.' };
    if (!verifyPassword(password, user.passwordHash)) {
      return { success: false, error: 'Invalid password. Please try again.' };
    }
    SessionStore.set(user.id);
    setState({
      user,
      isLoading: false,
      isAuthenticated: true,
      isAdmin: user.role === 'admin',
    });
    return { success: true };
  }, []);

  const signup = useCallback((name: string, email: string, password: string) => {
    const existing = UserStore.getByEmail(email);
    if (existing) return { success: false, error: 'An account with this email already exists.' };
    const user = UserStore.create({
      name,
      email: email.toLowerCase(),
      passwordHash: hashPassword(password),
      role: 'customer',
    });
    SessionStore.set(user.id);
    setState({
      user,
      isLoading: false,
      isAuthenticated: true,
      isAdmin: false,
    });
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    SessionStore.clear();
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
    });
  }, []);

  const resetPassword = useCallback((email: string) => {
    const user = UserStore.getByEmail(email);
    if (!user) return { success: false, message: 'No account found with this email.' };
    // In production, send email. For demo, we just confirm.
    return { success: true, message: 'Password reset link sent to your email. (Demo: password unchanged)' };
  }, []);

  const updateProfile = useCallback((data: Partial<User>) => {
    if (!state.user) return;
    const updated = UserStore.update(state.user.id, data);
    if (updated) {
      setState((s) => ({ ...s, user: updated }));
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
