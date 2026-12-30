"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormImage } from "@/components/shared/form-image";
import { FormInput } from "@/components/shared/form-input";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useCreateCategoryMutation, useUpdateCategoryMutation } from "@/store/api/categories/categories-api";
import type { Category } from "@/types/categories";

import {
  IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  createCategorySchema,
  updateCategorySchema,
  type CategoryValues,
} from "../schemas";

type CategoryFormProps = {
  category?: Category; // given when editing
  onClose: () => void;
};

export function CategoryForm({ category, onClose }: CategoryFormProps) {
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const isLoading = isCreating || isUpdating;

  const { control, handleSubmit, setError } = useForm<CategoryValues>({
    resolver: zodResolver(category ? updateCategorySchema : createCategorySchema),
    defaultValues: { name: category?.name ?? "", image: undefined },
  });

  async function onSubmit(values: CategoryValues) {
    const body = new FormData();
    if (values.name !== category?.name) body.append("name", values.name);
    if (values.image) body.append("image", values.image);

    if (category && !body.has("name") && !body.has("image")) {
      onClose(); // nothing was changed
      return;
    }

    try {
      const response = category
        ? await updateCategory({ categoryId: category.categoryId, body }).unwrap()
        : await createCategory(body).unwrap();
      toast.success(response.message);
      onClose();
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "CATEGORY_EXISTS") {
        setError("name", { message }, { shouldFocus: true });
        return;
      }

      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <FormInput control={control} name="name" label="Name" placeholder="e.g. Electronics" />

      <FormImage
        control={control}
        name="image"
        label="Image"
        description={`JPG, PNG, WEBP or AVIF, up to ${MAX_IMAGE_SIZE_MB} MB`}
        accept={IMAGE_TYPES.join(",")}
        currentImageUrl={category?.imageUrl}
        disabled={isLoading}
      />

      <DialogFooter>
        <Button type="button" variant="outline" disabled={isLoading} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {isLoading ? "Saving..." : category ? "Save changes" : "Add category"}
        </Button>
      </DialogFooter>
    </form>
  );
}
