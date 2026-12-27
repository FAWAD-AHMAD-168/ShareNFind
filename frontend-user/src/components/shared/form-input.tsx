"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

type FormInputProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = Omit<
  ComponentProps<"input">,
  "id" | "name" | "type" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref" | "required"
> & {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  type?: "text" | "email" | "password" | "number" | "tel" | "url" | "search" | "date";
  description?: string;
  icon?: ReactNode;
};

export function FormInput<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  type = "text",
  description,
  icon,
  disabled,
  ...props
}: FormInputProps<TFieldValues, TContext, TTransformedValues>) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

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

            <InputGroup>
              {icon && <InputGroupAddon>{icon}</InputGroupAddon>}

              <InputGroupInput
                {...props}
                {...field}
                id={id}
                type={isPassword && showPassword ? "text" : type}
                value={field.value ?? ""}
                onChange={(event) => {
                  const { value } = event.target;
                  // Number fields store a real number, or null when empty
                  field.onChange(type === "number" ? (value === "" ? null : Number(value)) : value);
                }}
                disabled={isDisabled}
                aria-invalid={fieldState.invalid}
                aria-describedby={describedBy || undefined}
              />

              {isPassword && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    disabled={isDisabled}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
