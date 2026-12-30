"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { getAfterLoginRoute } from "@/lib/routes";
import { useGetMeQuery } from "@/store/api/auth/auth-api";
import { useAppSelector } from "@/store/hooks";

// For logged-out users only
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const { data } = useGetMeQuery();

  // True only after the backend has confirmed the session
  const isLoggedIn = Boolean(user && data);

  useEffect(() => {
    if (isLoggedIn && user) router.replace(getAfterLoginRoute(user));
  }, [isLoggedIn, user, router]);

  return isLoggedIn ? null : children;
}
