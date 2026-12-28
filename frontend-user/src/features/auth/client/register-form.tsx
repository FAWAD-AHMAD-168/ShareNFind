"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormInput } from "@/components/shared/form-input";
import { FormSelect } from "@/components/shared/form-select";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useRegisterMutation } from "@/store/api/auth/auth-api";
import { useAppDispatch } from "@/store/hooks";
import { setPendingEmail } from "@/store/slices/auth-slice";

import { registerSchema, type RegisterValues } from "../schemas";

const affiliationOptions = [
  { label: "Student", value: "STUDENT" },
  { label: "Employee", value: "EMPLOYEE" },
];

export function RegisterForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const { control, handleSubmit, setError } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  function goToVerifyEmail(email: string) {
    dispatch(setPendingEmail(email));
    router.push("/verify-email");
  }

  async function onSubmit(values: RegisterValues) {
    const { email, password, affiliation } = values;

    try {
      const response = await registerUser({ email, password, affiliation }).unwrap();
      toast.success(response.message);
      goToVerifyEmail(email);
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "EMAIL_TAKEN") {
        setError("email", { message }, { shouldFocus: true });
        return;
      }

      // A code was already sent less than a minute ago
      if (code === "OTP_COOLDOWN") {
        toast.info("We already sent you a code. Check your email.");
        goToVerifyEmail(email);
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

        <FormSelect
          control={control}
          name="affiliation"
          label="I am a"
          placeholder="Choose student or employee"
          options={affiliationOptions}
        />

        <div className="space-y-2">
          <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-4">
            <FormInput control={control} name="password" label="Password" type="password" autoComplete="new-password" />
            <FormInput
              control={control}
              name="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
            />
          </div>
          <FieldDescription>Use at least 8 characters, with a letter and a number.</FieldDescription>
        </div>

        <Button type="submit" isLoading={isLoading} className="w-full">
          {isLoading ? "Creating account..." : "Create account"}
        </Button>
      </FieldGroup>
    </form>
  );
}
