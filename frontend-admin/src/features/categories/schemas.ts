import { z } from "zod";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_SIZE_MB = 4;

const name = z
  .string()
  .trim()
  .min(2, "Category name must be at least 2 characters")
  .max(50, "Category name must be 50 characters or fewer")
  .regex(/^[A-Za-z0-9 &\-'(),./]+$/, "Use only letters, numbers, spaces and & - ' ( ) , . /")
  .regex(/[A-Za-z0-9]/, "Category name must contain at least one letter or number");

const image = ({ isRequired }: { isRequired: boolean }) =>
  z.custom<File | undefined>().superRefine((file, ctx) => {
    if (!file) {
      if (isRequired) ctx.addIssue({ code: "custom", message: "Upload a category image" });
      return;
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      ctx.addIssue({ code: "custom", message: "Use a JPG, PNG, WEBP or AVIF image" });
    } else if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      ctx.addIssue({ code: "custom", message: `Image must be ${MAX_IMAGE_SIZE_MB} MB or smaller` });
    }
  });

export const createCategorySchema = z.object({ name, image: image({ isRequired: true }) });
export const updateCategorySchema = z.object({ name, image: image({ isRequired: false }) });

export type CategoryValues = z.infer<typeof createCategorySchema>;
