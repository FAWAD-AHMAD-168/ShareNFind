"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { LOGIN_ROUTE } from "@/lib/routes";
import { useGetMeQuery } from "@/store/api/auth/auth-api";
import { useAppSelector } from "@/store/hooks";

// For logged-in users only
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const { isLoading } = useGetMeQuery(); 
  const isLoggedOut = !isLoading && !user;

  useEffect(() => {
    if (isLoggedOut) router.replace(LOGIN_ROUTE);
  }, [isLoggedOut, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  return children;
}
