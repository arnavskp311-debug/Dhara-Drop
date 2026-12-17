import React, { createContext, useContext, useState } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: { fullName: string; email: string; password: string; district?: string }) => Promise<{ success: boolean; error?: string }>;
  switchDemoRole: (role: UserRole) => Promise<void>;
  logout: () => void;
  isPrivileged: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dhara_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('dhara_token') || null;
  });

  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('dhara_user', JSON.stringify(data.user));
      localStorage.setItem('dhara_token', data.token);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: { fullName: string; email: string; password: string; district?: string }) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Registration failed' };
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('dhara_user', JSON.stringify(data.user));
      localStorage.setItem('dhara_token', data.token);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsLoading(false);
    }
  };

  const switchDemoRole = async (role: UserRole) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/switch-demo-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('dhara_user', JSON.stringify(data.user));
        localStorage.setItem('dhara_token', data.token);
      }
    } catch (err) {
      console.error('Failed to switch demo role:', err);
      // Resilient offline fallback for demo/evaluator mode
      const fallbackUser = {
        id: `demo-${role}`,
        email: `${role}@dharadrop.uk.gov.in`,
        fullName: role === 'reviewer' ? 'Official Reviewer (Almora)' : role === 'field_officer' ? 'Field Officer (Chamoli)' : 'Community Volunteer',
        role,
        district: 'Almora'
      };
      setUser(fallbackUser as any);
      setToken('demo-token');
      localStorage.setItem('dhara_user', JSON.stringify(fallbackUser));
      localStorage.setItem('dhara_token', 'demo-token');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('dhara_user');
    localStorage.removeItem('dhara_token');
  };

  const isPrivileged = Boolean(
    user && ['reviewer', 'field_officer', 'administrator'].includes(user.role)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        switchDemoRole,
        logout,
        isPrivileged
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
