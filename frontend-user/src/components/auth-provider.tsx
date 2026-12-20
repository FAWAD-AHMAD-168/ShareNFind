"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as authApi from "@/lib/auth-api";
import type { User } from "@/lib/auth-api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  /** The logged-in user, or null */
  user: User | null;
  /** "loading" until the first /auth/me check has finished */
  status: AuthStatus;
  /** Call after login / email verification with the user the backend returned (or null) */
  setUser: (user: User | null) => void;
  /** Ask the backend again who is logged in */
  refreshUser: () => Promise<User | null>;
  /** End the session on the backend and forget the user */
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Goes up every time the user is set directly, so a slow /auth/me answer
  // that arrives afterwards cannot overwrite a fresh login.
  const changeCounter = useRef(0);

  const setUser = (next: User | null) => {
    changeCounter.current += 1;
    setUserState(next);
    setStatus(next ? "authenticated" : "unauthenticated");
  };

  const refreshUser = async () => {
    const startedAt = changeCounter.current;
    try {
      const me = await authApi.getMe();
      if (changeCounter.current === startedAt) setUser(me);
      return me;
    } catch {
      if (changeCounter.current === startedAt) setUser(null);
      return null;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the request fails, forget the user on this device
    } finally {
      setUser(null);
    }
  };

  // Check once, when the app first opens, whether the user is already logged in
  useEffect(() => {
    const startedAt = changeCounter.current;
    let cancelled = false;

    authApi
      .getMe()
      .then((me) => {
        if (cancelled || changeCounter.current !== startedAt) return;
        changeCounter.current += 1;
        setUserState(me);
        setStatus("authenticated");
      })
      .catch(() => {
        if (cancelled || changeCounter.current !== startedAt) return;
        changeCounter.current += 1;
        setUserState(null);
        setStatus("unauthenticated");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
