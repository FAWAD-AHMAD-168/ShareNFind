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
import { useResendVerificationOtpMutation, useVerifyEmailMutation } from "@/store/api/auth/auth-api";
import { useAppSelector } from "@/store/hooks";

import { verifyEmailSchema, type VerifyEmailValues } from "../schemas";
import { ResendOtpButton } from "./resend-otp-button";

export function VerifyEmailForm() {
  const router = useRouter();
  const pendingEmail = useAppSelector((state) => state.auth.pendingEmail);
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resendOtp] = useResendVerificationOtpMutation();

  const { control, handleSubmit, setError, setValue, getValues, trigger } = useForm<VerifyEmailValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { email: "", otp: "" },
    // Fills in the email saved by the register or login page
    values: pendingEmail ? { email: pendingEmail, otp: "" } : undefined,
  });

  async function onSubmit(values: VerifyEmailValues) {
    try {
      const response = await verifyEmail(values).unwrap();
      toast.success(response.message);
      router.replace("/login");
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "EMAIL_ALREADY_VERIFIED") {
        toast.info(message);
        router.replace("/login");
        return;
      }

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

    const response = await resendOtp({ email: getValues("email") }).unwrap();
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

        <FormOtp
          control={control}
          name="otp"
          label="Verification code"
          description="The code is valid for 10 minutes."
        />

        <div className="space-y-3">
          <Button type="submit" isLoading={isLoading} className="w-full">
            {isLoading ? "Verifying..." : "Verify email"}
          </Button>
          <ResendOtpButton onResend={handleResend} />
        </div>
      </FieldGroup>
    </form>
  );
}
