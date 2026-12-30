"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormImageProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  description?: string;
  accept?: string;
  disabled?: boolean;
  currentImageUrl?: string | null; // the saved image, when editing
};

export function FormImage<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  description,
  accept = "image/*",
  disabled,
  currentImageUrl,
}: FormImageProps<TFieldValues, TContext, TTransformedValues>) {
  const id = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState(0); // a new key clears the file input

  function updatePreview(file?: File) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = disabled || field.disabled;
        const hasNewImage = Boolean(field.value && previewUrl);
        const shownImage = hasNewImage ? previewUrl : currentImageUrl;
        const describedBy = [description && `${id}-description`, fieldState.invalid && `${id}-error`]
          .filter(Boolean)
          .join(" ");

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            <Input
              key={inputKey}
              ref={field.ref}
              id={id}
              type="file"
              accept={accept}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy || undefined}
              onBlur={field.onBlur}
              onChange={(event) => {
                const file = event.target.files?.[0];
                field.onChange(file);
                updatePreview(file);
              }}
            />

            {shownImage && (
              <div className="relative aspect-8/5 overflow-hidden rounded-lg border bg-muted">
                <Image src={shownImage} alt={`${label} preview`} fill unoptimized className="object-contain" />
                {hasNewImage && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Remove ${label}`}
                    className="absolute top-2 right-2"
                    disabled={isDisabled}
                    onClick={() => {
                      field.onChange(undefined);
                      updatePreview();
                      setInputKey((key) => key + 1);
                    }}
                  >
                    <X />
                  </Button>
                )}
              </div>
            )}

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
