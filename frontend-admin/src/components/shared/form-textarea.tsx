"use client";

import { useId, type ComponentProps } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

type FormTextareaProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = Omit<
  ComponentProps<"textarea">,
  "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref" | "required"
> & {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  description?: string;
};

export function FormTextarea<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  description,
  disabled,
  ...props
}: FormTextareaProps<TFieldValues, TContext, TTransformedValues>) {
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

            <Textarea
              {...props}
              {...field}
              id={id}
              value={field.value ?? ""}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy || undefined}
            />

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}