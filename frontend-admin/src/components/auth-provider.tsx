"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as authApi from "@/lib/auth-api";
import type { User } from "@/lib/auth-api";
import { setSessionExpiredHandler } from "@/lib/api";
import { parseApiError } from "@/lib/api-error";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  /** The signed-in user (admin or not), or null */
  user: User | null;
  /** "loading" until the first /auth/me check has finished */
  status: AuthStatus;
  /** True only for an ACTIVE account with role ADMIN */
  isAdmin: boolean;
  /** True when a signed-in session ended on its own (expired, revoked, password changed) */
  sessionExpired: boolean;
  /** Call after login with the user the backend returned (or null) */
  setUser: (user: User | null) => void;
  /** End the session on the backend and forget the user */
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [sessionExpired, setSessionExpired] = useState(false);

  // Latest status, readable inside event listeners
  const statusRef = useRef<AuthStatus>("loading");
  // Goes up every time the user changes, so a slow /auth/me answer
  // that arrives afterwards cannot overwrite a newer login or logout.
  const changeCounter = useRef(0);

  const setUser = (next: User | null) => {
    changeCounter.current += 1;
    statusRef.current = next ? "authenticated" : "unauthenticated";
    setUserState(next);
    setStatus(statusRef.current);
    if (next) setSessionExpired(false);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the request fails, forget the user on this device
    } finally {
      setUser(null);
      setSessionExpired(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const applyUser = (next: User | null) => {
      changeCounter.current += 1;
      statusRef.current = next ? "authenticated" : "unauthenticated";
      setUserState(next);
      setStatus(statusRef.current);
    };

    // A signed-in session has ended by itself
    const markExpired = () => {
      if (statusRef.current !== "authenticated") return;
      applyUser(null);
      setSessionExpired(true);
    };

    // 1. When the app first opens, check whether someone is already signed in
    const startedAt = changeCounter.current;
    authApi
      .getMe()
      .then((me) => {
        if (!cancelled && changeCounter.current === startedAt) applyUser(me);
      })
      .catch(() => {
        if (!cancelled && changeCounter.current === startedAt) applyUser(null);
      });

    // 2. The API layer tells us when a session could not be refreshed
    setSessionExpiredHandler(markExpired);

    // 3. When the admin comes back to this tab, re-check the session and role
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible" || statusRef.current !== "authenticated") return;
      const checkStartedAt = changeCounter.current;

      authApi
        .getMe()
        .then((me) => {
          if (!cancelled && changeCounter.current === checkStartedAt) applyUser(me);
        })
        .catch((err) => {
          if (cancelled || changeCounter.current !== checkStartedAt) return;
          // Only a real "not allowed" answer ends the session; a network blip does not
          const { status: httpStatus } = parseApiError(err);
          if (httpStatus === 401 || httpStatus === 403) markExpired();
        });
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      setSessionExpiredHandler(null);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        isAdmin: authApi.isAdminUser(user),
        sessionExpired,
        setUser,
        logout,
      }}
    >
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
