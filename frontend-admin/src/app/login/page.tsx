
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import * as authApi from "@/lib/auth-api";
import { parseApiError } from "@/lib/api-error";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setUser, sessionExpired } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    let user: authApi.User;
    try {
      // POST /api/auth/login → same endpoint as the user app; backend sets the auth cookies
      user = await authApi.login({ email: authApi.normalizeEmail(email), password });
    } catch (err) {
      setError(parseApiError(err).message);
      setLoading(false);
      return;
    }

    // Correct password, but not an admin: end that session straight away
    if (!authApi.isAdminUser(user)) {
      try {
        await authApi.logout();
      } catch {
        // Ignore: the user is forgotten on this device either way
      }
      setUser(null);
      setError("This account is not an administrator. Only admin accounts can sign in here.");
      setLoading(false);
      return;
    }

    setUser(user);
    router.replace("/dashboard");
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-white p-8 shadow-sm">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary text-2xl font-bold">
            S
          </div>

          <h1 className="text-3xl font-bold text-foreground">
            Admin Portal
          </h1>

          <p className="text-sm text-muted-foreground">
            Sign in to manage the ShareNFind platform.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {sessionExpired && !error && (
            <p role="status" className="rounded-md bg-primary-soft px-3 py-2 text-sm text-primary">
              Your session has ended. Please sign in again.
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Admin Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="admin@uog.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="text-right">
            <a
              href={authApi.USER_FORGOT_PASSWORD_URL}
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </a>
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Restricted access. Authorized administrators only.
        </p>
      </div>
    </main>
  );
}
