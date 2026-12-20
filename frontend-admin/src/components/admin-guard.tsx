"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

// Pages anyone may open. Every other page requires an ADMIN account.
const PUBLIC_PATHS = ["/login"];

function StatusScreen({ message }: { message: string }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <p className="text-sm text-muted-foreground">{message}</p>
    </main>
  );
}

// Shown when someone is signed in, but not with an active ADMIN account
function AccessDenied({ email, onLogout }: { email: string; onLogout: () => Promise<void> }) {
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await onLogout();
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive-soft text-2xl font-bold text-destructive">
          !
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Access denied</h1>
          <p className="text-sm text-muted-foreground">
            You are signed in as <span className="font-medium text-foreground">{email}</span>, which is
            not an active administrator account.
          </p>
        </div>

        <Button className="w-full" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? "Signing out…" : "Sign out and use an admin account"}
        </Button>

        <p className="text-xs text-muted-foreground">
          Signing out here also signs you out of the ShareNFind user app in this browser.
        </p>
      </div>
    </main>
  );
}

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, isAdmin, logout } = useAuth();

  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (status === "loading") return;

    if (!isPublic && status === "unauthenticated") {
      router.replace("/login");
    } else if (isPublic && isAdmin) {
      // An admin who is already signed in does not need the login page
      router.replace("/dashboard");
    }
  }, [status, isAdmin, isPublic, router]);

  if (status === "loading") {
    return <StatusScreen message="Checking your session…" />;
  }

  if (isPublic) {
    return isAdmin ? <StatusScreen message="Opening the dashboard…" /> : <>{children}</>;
  }

  if (status === "unauthenticated" || !user) {
    return <StatusScreen message="Redirecting to sign in…" />;
  }

  if (!isAdmin) {
    return <AccessDenied email={user.email} onLogout={logout} />;
  }

  return <>{children}</>;
}
