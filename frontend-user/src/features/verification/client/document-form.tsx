"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormImage } from "@/components/shared/form-image";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useSubmitVerificationMutation } from "@/store/api/verification/verification-api";

import { IMAGE_TYPES, MAX_IMAGE_SIZE_MB } from "../constants";
import { documentSchema, type DocumentValues } from "../schemas";

const ACCEPT = IMAGE_TYPES.join(",");

export function DocumentForm({ onEditProfile }: { onEditProfile: () => void }) {
  const [submitVerification, { isLoading }] = useSubmitVerificationMutation();

  const { control, handleSubmit, setError } = useForm<DocumentValues>({
    resolver: zodResolver(documentSchema),
  });

  async function onSubmit(values: DocumentValues) {
    const formData = new FormData();
    formData.append("documentFront", values.documentFront);
    if (values.documentBack) formData.append("documentBack", values.documentBack);

    try {
      const response = await submitVerification(formData).unwrap();
      toast.success(response.message);
    } catch (error) {
      const { message, errors } = getApiError(error);
      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormImage
          control={control}
          name="documentFront"
          label="Front of your university ID card"
          description={`JPG, PNG, WEBP or AVIF, up to ${MAX_IMAGE_SIZE_MB} MB`}
          accept={ACCEPT}
          disabled={isLoading}
        />

        <FormImage
          control={control}
          name="documentBack"
          label="Back of your ID card (optional)"
          accept={ACCEPT}
          disabled={isLoading}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={isLoading} onClick={onEditProfile}>
            Edit my details
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {isLoading ? "Submitting..." : "Submit for verification"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
