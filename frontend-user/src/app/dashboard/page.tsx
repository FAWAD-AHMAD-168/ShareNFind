"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { UserHeader } from "@/components/user-header";
import type { IdentityStatus } from "@/lib/auth-api";

const IDENTITY_LABELS: Record<IdentityStatus, string> = {
  NOT_SUBMITTED: "Not submitted yet",
  PENDING: "Waiting for admin review",
  APPROVED: "Approved",
  REJECTED: "Rejected — please resubmit",
};

const toTitle = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

export default function DashboardPage() {
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  // Only logged-in users may see this page
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login");
    }
  }, [status, router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    // POST /api/auth/logout → backend ends the session and clears the cookies
    await logout();
    router.replace("/auth/login");
  };

  if (status !== "authenticated" || !user) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
        <p className="text-sm text-muted-foreground">Loading your account…</p>
      </main>
    );
  }

  const details = [
    { label: "Email", value: user.email },
    { label: "Affiliation", value: toTitle(user.affiliation) },
    { label: "Email verified", value: user.emailVerified ? "Yes" : "No" },
    { label: "Identity verification", value: IDENTITY_LABELS[user.identityStatus] },
    { label: "Account status", value: toTitle(user.accountStatus) },
  ];

  return (
    <>
    <UserHeader />
    <main className="flex-1 bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-brand">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-2xl font-bold text-primary">
            S
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome{user.profile.fullName ? `, ${user.profile.fullName}` : ""}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            You are signed in to ShareNFind.
          </p>
        </div>

        <dl className="space-y-3">
          {details.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 border-b border-border pb-3 text-sm"
            >
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="text-right font-medium text-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>

        <Button
          type="button"
          variant="outline"
          className="mt-8 w-full"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out…" : "Log out"}
        </Button>
      </div>
    </main>
    </>
  );
}
