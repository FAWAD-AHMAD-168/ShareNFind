
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/auth-provider";
import * as authApi from "@/lib/auth-api";
import { parseApiError } from "@/lib/api-error";

// useSearchParams() must be inside a <Suspense> boundary, otherwise `next build` fails
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  );
}

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  // Pre-filled from /auth/verify-email?email=... (set by the register and login pages)
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      // POST /api/auth/verify-email → backend verifies AND logs the user in (sets cookies)
      const { user } = await authApi.verifyEmail({ email: authApi.normalizeEmail(email), otp });
      setUser(user);
      router.replace("/dashboard");
    } catch (err) {
      setError(parseApiError(err).message);
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");

    if (!email.trim()) {
      setError("Enter your university email first, then press Resend code.");
      return;
    }

    setResending(true);
    try {
      // POST /api/auth/resend-verification-otp (backend allows one resend per 60 seconds)
      const message = await authApi.resendVerificationOtp({ email: authApi.normalizeEmail(email) });
      setInfo(message);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-brand">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-2xl text-primary">
            ✉
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Verify your email
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Enter the six-digit verification code sent to your university email.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">University email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@uog.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="otp">Verification code</Label>
            <Input
              id="otp"
              type="text"
              inputMode="numeric"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              maxLength={6}
              required
            />
            <p className="text-xs text-muted-foreground">
              The code must contain exactly six digits.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          {info && (
            <p role="status" className="rounded-md bg-success-soft px-3 py-2 text-sm text-success">
              {info}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={otp.length !== 6 || loading}>
            {loading ? "Verifying…" : "Verify email"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Didn&apos;t receive a code?{" "}
          <button
            type="button"
            className="font-semibold text-primary hover:underline"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          <Link href="/auth/register" className="font-semibold text-primary hover:underline">
            Back to registration
          </Link>
        </p>
      </div>
    </main>
  );
}
