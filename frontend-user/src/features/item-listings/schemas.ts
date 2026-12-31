import { z } from "zod";

import type { ImageValue } from "@/components/shared/form-images";

import { FEE_RULES, IMAGE_TYPES, MAX_IMAGE_SIZE_MB, MAX_ITEM_IMAGES } from "./constants";

const images = z.custom<ImageValue[]>().superRefine((value, ctx) => {
  const addIssue = (message: string) => ctx.addIssue({ code: "custom", message });
  const files = (value ?? []).flatMap(({ file }) => (file ? [file] : []));

  if (!value?.length) {
    addIssue("Add at least one photo");
  } else if (value.length > MAX_ITEM_IMAGES) {
    addIssue(`You can add up to ${MAX_ITEM_IMAGES} photos`);
  } else if (files.some((file) => !IMAGE_TYPES.includes(file.type))) {
    addIssue("Use only JPG, PNG, WEBP or AVIF photos");
  } else if (files.some((file) => file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024)) {
    addIssue(`Each photo must be ${MAX_IMAGE_SIZE_MB} MB or smaller`);
  }
});

export const itemSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(100, "Title must be 100 characters or fewer"),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(1000, "Description must be 1000 characters or fewer"),
    categoryId: z.string().min(1, "Choose a category"),
    usageType: z.enum(["CAMPUS_ONLY", "ANYWHERE"], "Choose where it can be used"),
    borrowingType: z.enum(["FREE", "PAID"], "Choose free or paid"),
    fee: z.number().nullable(), // paid items only
    maxBorrowDays: z.string(), // items used anywhere only
    images,
  })
  .superRefine(({ usageType, borrowingType, fee, maxBorrowDays }, ctx) => {
    const rule = FEE_RULES[usageType];

    if (borrowingType === "PAID" && (fee === null || !Number.isInteger(fee) || fee < rule.min || fee > rule.max)) {
      ctx.addIssue({
        code: "custom",
        path: ["fee"],
        message: `Enter a whole number from ${rule.min} to ${rule.max}`,
      });
    }

    if (usageType === "ANYWHERE" && !maxBorrowDays) {
      ctx.addIssue({ code: "custom", path: ["maxBorrowDays"], message: "Choose the maximum number of days" });
    }
  });

export type ItemValues = z.infer<typeof itemSchema>;
