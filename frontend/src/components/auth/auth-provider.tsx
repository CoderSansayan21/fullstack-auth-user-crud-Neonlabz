'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types/user';
import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type LoginValues,
  type RegisterValues,
} from '@/lib/auth-api';
import { clearSessionHint, setSessionHint } from '@/lib/session-hint';
import { ApiError, isTransientError } from '@/lib/api-client';
import { retry } from '@/lib/retry';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (values: LoginValues) => Promise<User>;
  register: (values: RegisterValues) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  clearSession: () => void;
  handleUnauthorized: (error: unknown) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const initialized = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let mounted = true;
    const controller = new AbortController();

    void retry(() => getMe(controller.signal), {
      attempts: 15,
      delayMs: 5000,
      shouldRetry: isTransientError,
      signal: controller.signal,
    })
      .then((currentUser) => {
        if (!mounted) return;
        setUser(currentUser);
        setStatus('authenticated');
        setSessionHint();
      })
      .catch((error: unknown) => {
        if (!mounted) return;
        void error;
        setUser(null);
        setStatus('unauthenticated');
        clearSessionHint();
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  const login = useCallback(async (values: LoginValues) => {
    const loggedInUser = await loginRequest(values);
    setUser(loggedInUser);
    setStatus('authenticated');
    setSessionHint();
    return loggedInUser;
  }, []);

  const register = useCallback((values: RegisterValues) => registerRequest(values), []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    setStatus('unauthenticated');
    clearSessionHint();
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    setStatus('authenticated');
    setSessionHint();
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setStatus('unauthenticated');
    clearSessionHint();
  }, []);

  const handleUnauthorized = useCallback(
    (error: unknown): boolean => {
      if (!(error instanceof ApiError) || error.status !== 401) return false;
      clearSession();
      router.replace('/login');
      return true;
    },
    [clearSession, router],
  );

  const value = useMemo(
    () => ({
      user,
      status,
      login,
      register,
      logout,
      updateUser,
      clearSession,
      handleUnauthorized,
    }),
    [user, status, login, register, logout, updateUser, clearSession, handleUnauthorized],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
