"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormInput } from "@/components/shared/form-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useForgotPasswordMutation } from "@/store/api/auth/auth-api";
import { useAppDispatch } from "@/store/hooks";
import { setPendingEmail } from "@/store/slices/auth-slice";

import { forgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

export function ForgotPasswordForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const { control, handleSubmit, setError } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function goToResetPassword(email: string) {
    dispatch(setPendingEmail(email));
    router.push("/reset-password");
  }

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      const response = await forgotPassword(values).unwrap();
      toast.success(response.message);
      goToResetPassword(values.email);
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      // A code was already sent less than a minute ago
      if (code === "OTP_COOLDOWN") {
        toast.info("We already sent you a code. Check your email.");
        goToResetPassword(values.email);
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
          label="University email"
          type="email"
          placeholder="you@uog.edu.pk"
          autoComplete="email"
          icon={<Mail />}
        />

        <Button type="submit" isLoading={isLoading} className="w-full">
          {isLoading ? "Sending code..." : "Send code"}
        </Button>
      </FieldGroup>
    </form>
  );
}
