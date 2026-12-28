"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormInput } from "@/components/shared/form-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { AFTER_LOGIN_ROUTE } from "@/lib/routes";
import { setFormErrors } from "@/lib/set-form-error";
import { useLoginMutation, useLogoutMutation } from "@/store/api/auth/auth-api";

import { loginSchema, type LoginValues } from "../schemas";

export function LoginForm() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const [logout] = useLogoutMutation();

  const { control, handleSubmit, setError } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    try {
      const response = await login(values).unwrap();

      // The backend accepts members too, so end their session here
      if (response.data.user.role !== "ADMIN") {
        toast.error("This account doesn't have admin access.");
        await logout().unwrap();
        return;
      }

      toast.success(response.message);
      router.replace(AFTER_LOGIN_ROUTE);
    } catch (error) {
      const { message, errors } = getApiError(error);
      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormInput
          control={control}
          name="email"
          label="Email"
          type="email"
          placeholder="you@uog.edu.pk"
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
            className="ml-auto block w-fit text-sm text-primary underline-offset-4 hover:underline"
          >
            Forgot your password?
          </Link>
        </div>

        <Button type="submit" isLoading={isLoading} className="w-full">
          {isLoading ? "Logging in..." : "Login"}
        </Button>
      </FieldGroup>
    </form>
  );
}
