"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormInput } from "@/components/shared/form-input";
import { FormOtp } from "@/components/shared/form-otp";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useForgotPasswordMutation, useResetPasswordMutation } from "@/store/api/auth/auth-api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearUser } from "@/store/slices/auth-slice";

import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";
import { ResendOtpButton } from "./resend-otp-button";

export function ResetPasswordForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pendingEmail = useAppSelector((state) => state.auth.pendingEmail);
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [forgotPassword] = useForgotPasswordMutation();

  const { control, handleSubmit, setError, setValue, getValues, trigger } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "", otp: "", newPassword: "", confirmPassword: "" },
    // Fills in the email saved by the forgot password page
    values: pendingEmail ? { email: pendingEmail, otp: "", newPassword: "", confirmPassword: "" } : undefined,
  });

  async function onSubmit(values: ResetPasswordValues) {
    const { email, otp, newPassword } = values;

    try {
      const response = await resetPassword({ email, otp, newPassword }).unwrap();
      dispatch(clearUser()); // the backend logs out every device
      toast.success(response.message);
      router.replace("/login");
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      // Wrong, expired or locked code
      if (code?.startsWith("OTP_")) {
        setValue("otp", "");
        setError("otp", { message }, { shouldFocus: true });
        return;
      }

      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  async function handleResend() {
    const isEmailValid = await trigger("email", { shouldFocus: true });
    if (!isEmailValid) return false;

    const response = await forgotPassword({ email: getValues("email") }).unwrap();
    toast.success(response.message);
    return true;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormInput
          control={control}
          name="email"
          label="University email"
          type="email"
          placeholder="you@uog.edu.pk"
          autoComplete="email"
          icon={<Mail />}
        />

        <FormOtp control={control} name="otp" label="Reset code" description="The code is valid for 10 minutes." />

        <FormInput
          control={control}
          name="newPassword"
          label="New password"
          type="password"
          autoComplete="new-password"
          description="Use at least 8 characters, with a letter and a number."
        />

        <FormInput
          control={control}
          name="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
        />

        <div className="space-y-3">
          <Button type="submit" isLoading={isLoading} className="w-full">
            {isLoading ? "Resetting..." : "Reset password"}
          </Button>
          <ResendOtpButton onResend={handleResend} />
        </div>
      </FieldGroup>
    </form>
  );
}
