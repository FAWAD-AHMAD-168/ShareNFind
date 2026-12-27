"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type SelectOption = {
  label: string;
  value: string;
};

type FormSelectProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
};

export function FormSelect<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  options,
  placeholder = "Select an option",
  description,
  disabled,
  className,
}: FormSelectProps<TFieldValues, TContext, TTransformedValues>) {
  const id = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = disabled || field.disabled;
        // An empty string becomes null so the placeholder shows
        const selectedValue: string | null = field.value || null;
        const describedBy = [description && `${id}-description`, fieldState.invalid && `${id}-error`]
          .filter(Boolean)
          .join(" ");

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            <Select
              items={options}
              value={selectedValue}
              onValueChange={(value) => field.onChange(value ?? "")}
              onOpenChange={(open) => {
                if (!open) field.onBlur();
              }}
              disabled={isDisabled}
            >
              <SelectTrigger
                ref={field.ref}
                id={id}
                className={className}
                aria-invalid={fieldState.invalid}
                aria-describedby={describedBy || undefined}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}