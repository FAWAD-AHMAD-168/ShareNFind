"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { VERIFICATION_ROUTE } from "@/lib/routes";
import { useAppSelector } from "@/store/hooks";

// For approved members only. Use it inside AuthGuard.
export function ApprovedGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const identityStatus = useAppSelector((state) => state.auth.user?.identityStatus);
  const isApproved = identityStatus === "APPROVED";

  useEffect(() => {
    if (identityStatus && !isApproved) router.replace(VERIFICATION_ROUTE);
  }, [identityStatus, isApproved, router]);

  return isApproved ? children : null;
}
