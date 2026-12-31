"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { FormImages } from "@/components/shared/form-images";
import { FormInput } from "@/components/shared/form-input";
import { FormSelect } from "@/components/shared/form-select";
import { FormTextarea } from "@/components/shared/form-textarea";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useGetCategoriesQuery } from "@/store/api/categories/categories-api";
import { useCreateItemMutation, useUpdateItemMutation } from "@/store/api/item-listings/item-listings-api";
import type { ItemDetails } from "@/types/item-listings";

import {
  BORROWING_OPTIONS,
  BORROW_DAY_OPTIONS,
  FEE_RULES,
  IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  MAX_ITEM_IMAGES,
  USAGE_OPTIONS,
} from "../constants";
import { itemSchema, type ItemValues } from "../schemas";

function toFormData(values: ItemValues, savedImages: string[]) {
  const body = new FormData();
  body.append("title", values.title);
  body.append("description", values.description);
  body.append("categoryId", values.categoryId);
  body.append("usageType", values.usageType);
  body.append("borrowingType", values.borrowingType);
  if (values.borrowingType === "PAID") body.append("fee", String(values.fee));
  if (values.usageType === "ANYWHERE") body.append("maxBorrowDays", values.maxBorrowDays);

  for (const { file } of values.images) {
    if (file) body.append("images", file);
  }
  for (const url of savedImages) {
    if (!values.images.some((image) => image.url === url)) body.append("removeImages", url);
  }
  return body;
}

// One form for adding and editing. Pass `item` when editing.
export function ItemForm({ item }: { item?: ItemDetails }) {
  const router = useRouter();
  const { data: categoriesData, isLoading: isLoadingCategories } = useGetCategoriesQuery();
  const [createItem, { isLoading: isCreating }] = useCreateItemMutation();
  const [updateItem, { isLoading: isUpdating }] = useUpdateItemMutation();
  const isSaving = isCreating || isUpdating;

  const { control, handleSubmit, setError } = useForm<ItemValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      title: item?.title ?? "",
      description: item?.description ?? "",
      categoryId: item?.category?.categoryId ?? "",
      usageType: item?.usageType,
      borrowingType: item?.borrowingType,
      fee: item?.borrowingType === "PAID" ? item.fee : null,
      maxBorrowDays: item?.maxBorrowDays ? String(item.maxBorrowDays) : "",
      images: item?.images.map((url) => ({ url })) ?? [],
    },
  });

  const usageType = useWatch({ control, name: "usageType" });
  const borrowingType = useWatch({ control, name: "borrowingType" });
  const feeRule = usageType ? FEE_RULES[usageType] : undefined;

  const categoryOptions = (categoriesData?.data.categories ?? []).map(({ name, categoryId }) => ({
    label: name,
    value: categoryId,
  }));

  // The item keeps its category even if an admin has deactivated it since
  const savedCategory = item?.category;
  if (categoriesData && savedCategory && !categoryOptions.some(({ value }) => value === savedCategory.categoryId)) {
    categoryOptions.push({ label: `${savedCategory.name} (no longer available)`, value: savedCategory.categoryId });
  }

  async function onSubmit(values: ItemValues) {
    const body = toFormData(values, item?.images ?? []);

    try {
      const response = item
        ? await updateItem({ itemId: item.itemId, body }).unwrap()
        : await createItem(body).unwrap();
      toast.success(response.message);
      router.push("/my-listings");
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "CATEGORY_UNAVAILABLE") {
        setError("categoryId", { message }, { shouldFocus: true });
        return;
      }

      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormImages
          control={control}
          name="images"
          label="Photos"
          max={MAX_ITEM_IMAGES}
          description={`JPG, PNG, WEBP or AVIF, up to ${MAX_IMAGE_SIZE_MB} MB each. The first photo is the cover.`}
          accept={IMAGE_TYPES.join(",")}
          disabled={isSaving}
        />

        <FormInput control={control} name="title" label="Title" placeholder="e.g. Scientific calculator" />

        <FormTextarea
          control={control}
          name="description"
          label="Description"
          placeholder="Mention its condition and anything the borrower should know"
        />

        <FormSelect
          control={control}
          name="categoryId"
          label="Category"
          placeholder={isLoadingCategories ? "Loading categories..." : "Choose a category"}
          options={categoryOptions}
          disabled={isLoadingCategories}
        />

        <div className="grid items-start gap-5 sm:grid-cols-2">
          <FormSelect
            control={control}
            name="usageType"
            label="Where can it be used?"
            placeholder="Choose an option"
            description="Campus items are returned the same day."
            options={USAGE_OPTIONS}
          />
          <FormSelect
            control={control}
            name="borrowingType"
            label="Free or paid?"
            placeholder="Choose an option"
            options={BORROWING_OPTIONS}
          />
        </div>

        {usageType === "ANYWHERE" && (
          <FormSelect
            control={control}
            name="maxBorrowDays"
            label="Longest borrowing time"
            placeholder="Choose the number of days"
            options={BORROW_DAY_OPTIONS}
          />
        )}

        {borrowingType === "PAID" && (
          <FormInput
            control={control}
            name="fee"
            label={feeRule ? `Fee ${feeRule.unit}` : "Fee"}
            type="number"
            icon="Rs."
            placeholder="0"
            description={
              feeRule
                ? `From Rs. ${feeRule.min} to Rs. ${feeRule.max} ${feeRule.unit}.`
                : "Choose where it can be used to see the fee limits."
            }
          />
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => router.push("/my-listings")}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {isSaving ? "Saving..." : item ? "Save changes" : "Submit for review"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
