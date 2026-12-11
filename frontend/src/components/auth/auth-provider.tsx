'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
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

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (values: LoginValues) => Promise<User>;
  register: (values: RegisterValues) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let mounted = true;

    void getMe()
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

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
