"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { getAfterLoginRoute } from "@/lib/routes";

import { FormInput } from "@/components/shared/form-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useLoginMutation } from "@/store/api/auth/auth-api";
import { useAppDispatch } from "@/store/hooks";
import { setPendingEmail } from "@/store/slices/auth-slice";

import { loginSchema, type LoginValues } from "../schemas";

export function LoginForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const { control, handleSubmit, setError } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    try {
      const response = await login(values).unwrap();
      toast.success(response.message);
      router.replace(getAfterLoginRoute(response.data.user));
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "EMAIL_NOT_VERIFIED") {
        dispatch(setPendingEmail(values.email));
        toast.info(message);
        router.push("/verify-email");
        return;
      }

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
