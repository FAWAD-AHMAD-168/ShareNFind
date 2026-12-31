"use client";

import { useId } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

// A saved image has only a url. A new one also has the file, and its url is a local preview.
export type ImageValue = {
  url: string;
  file?: File;
};

type FormImagesProps<TFieldValues extends FieldValues, TContext, TTransformedValues> = {
  control: Control<TFieldValues, TContext, TTransformedValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  max: number;
  description?: string;
  accept?: string;
  disabled?: boolean;
};

export function FormImages<TFieldValues extends FieldValues, TContext, TTransformedValues>({
  control,
  name,
  label,
  max,
  description,
  accept = "image/*",
  disabled,
}: FormImagesProps<TFieldValues, TContext, TTransformedValues>) {
  const id = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const images: ImageValue[] = field.value ?? [];
        const isDisabled = disabled || field.disabled;
        const describedBy = [description && `${id}-description`, fieldState.invalid && `${id}-error`]
          .filter(Boolean)
          .join(" ");

        function addFiles(files: File[]) {
          const newImages = files
            .slice(0, max - images.length)
            .map((file) => ({ file, url: URL.createObjectURL(file) }));
          field.onChange([...images, ...newImages]);
        }

        function removeImage(image: ImageValue) {
          if (image.file) URL.revokeObjectURL(image.url);
          field.onChange(images.filter(({ url }) => url !== image.url));
        }

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={id}>
              {label} ({images.length}/{max})
            </FieldLabel>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((image, index) => (
                <div key={image.url} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                  <Image src={image.url} alt={`Photo ${index + 1}`} fill unoptimized className="object-cover" />
                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium">
                      Cover
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute top-2 right-2"
                    disabled={isDisabled}
                    onClick={() => removeImage(image)}
                  >
                    <X />
                  </Button>
                </div>
              ))}

              {images.length < max && (
                <label
                  className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/25 has-disabled:cursor-not-allowed has-disabled:opacity-50 ${
                    fieldState.invalid ? "border-destructive" : "border-input"
                  }`}
                >
                  <ImagePlus className="size-6" />
                  Add photos
                  <input
                    ref={field.ref}
                    id={id}
                    type="file"
                    multiple
                    accept={accept}
                    className="sr-only"
                    disabled={isDisabled}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={describedBy || undefined}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      addFiles(Array.from(event.target.files ?? []));
                      event.target.value = ""; // lets the user pick the same file again
                    }}
                  />
                </label>
              )}
            </div>

            {description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
