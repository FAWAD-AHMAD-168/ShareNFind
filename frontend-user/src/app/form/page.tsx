"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormInput } from "@/components/shared/form-input";
import { Button } from "@/components/ui/button";

// Same rules and messages as loginValidator in the backend
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .pipe(
      z.email("Enter a valid email address").regex(/^[^\s@]+@uog\.edu\.pk$/, "Use your @uog.edu.pk university email"),
    ),
  password: z.string().min(8, "Password is required").regex(/^(?=.*[a-z])(?=.*\d)/, "Password must contain at least one lowercase letter, and one number"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    // TODO: replace this fake wait with the real login API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.info(`Form is valid for ${values.email} and ${values.password}.  Backend not connected yet.`);
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-muted px-4 py-10">
      <div className="w-full max-w-md">
        {/* TODO: replace this text with the brand logo */}
        <Link href="/" className="mx-auto mb-6 block w-fit text-2xl font-bold text-primary">
          ShareNFind
        </Link>

        <div className="rounded-xl border bg-card p-6 shadow-brand-sm sm:p-8">
          <div className="mb-6 space-y-1 text-center">
            <h1 className="text-2xl font-semibold">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Log in to your account to continue.</p>
          </div>

          {/* The [&_...] class makes every input in this form 44px tall */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 **:data-[slot=input-group]:h-11">
            <FormInput
              control={control}
              name="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              icon={<Mail />}
            />

            <div className="space-y-2">
              <FormInput
                control={control}
                name="password"
                label="Password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                icon={<Lock />}
              />
              <Link
                href="/forgot-password"
                className="ml-auto block w-fit text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={isSubmitting} className="w-full">
              {isSubmitting ? "Logging in..." : "Log in"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
