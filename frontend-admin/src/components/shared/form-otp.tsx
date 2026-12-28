"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const OTP_LENGTH = 6;

type FormOtpProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  description?: string;
  disabled?: boolean;
};

export function FormOtp<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  description,
  disabled,
}: FormOtpProps<TFieldValues, TContext, TTransformedValues>) {
  const id = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = disabled || field.disabled;
        const describedBy = [description && `${id}-description`, fieldState.invalid && `${id}-error`]
          .filter(Boolean)
          .join(" ");

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            <InputOTP
              {...field}
              id={id}
              value={field.value ?? ""}
              maxLength={OTP_LENGTH}
              pattern="^\d+$"
              pasteTransformer={(text) => text.replace(/\D/g, "")}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy || undefined}
            >
              <InputOTPGroup className="w-full">
                {Array.from({ length: OTP_LENGTH }, (_, index) => (
                  <InputOTPSlot key={index} index={index} aria-invalid={fieldState.invalid} className="h-12 w-full" />
                ))}
              </InputOTPGroup>
            </InputOTP>

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
