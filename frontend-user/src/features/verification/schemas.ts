import { z } from "zod";

import { IMAGE_TYPES, MAX_IMAGE_SIZE_MB } from "./constants";

const PK_MOBILE = /^(\+92|0)3\d{9}$/;

const profileFields = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be 100 characters or fewer")
    .regex(/^[\p{L} .'-]+$/u, "Use only letters, spaces, dots, apostrophes and hyphens"),
  universityIdNumber: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "University ID number must be at least 3 characters")
    .max(30, "University ID number must be 30 characters or fewer")
    .regex(/^[A-Z0-9/-]+$/, "Use only letters, numbers, - and /"),
  department: z.string().min(1, "Choose your department"),
  phone: z.string().refine((value) => {
    const phone = value.replace(/[\s-]/g, "");
    return phone === "" || PK_MOBILE.test(phone);
  }, "Enter a valid mobile number, e.g. 03001234567"),
  bio: z.string().trim().max(300, "Bio must be 300 characters or fewer"),
  // Checked only for the matching account type below
  program: z.string(),
  semester: z.string(),
  designation: z.string(),
});

export const studentProfileSchema = profileFields.extend({
  program: z.string().min(1, "Choose your program"),
  semester: z.string().min(1, "Choose your semester"),
});

export const employeeProfileSchema = profileFields.extend({
  designation: z
    .string()
    .trim()
    .min(2, "Designation must be at least 2 characters")
    .max(100, "Designation must be 100 characters or fewer"),
});

const imageFile = (requiredMessage: string) =>
  z
    .file(requiredMessage)
    .max(MAX_IMAGE_SIZE_MB * 1024 * 1024, `Image must be ${MAX_IMAGE_SIZE_MB} MB or smaller`)
    .mime(IMAGE_TYPES, "Use a JPG, PNG, WEBP or AVIF image");

export const documentSchema = z.object({
  documentFront: imageFile("Upload the front of your ID card"),
  documentBack: imageFile("Choose a valid image").optional(),
});

export type ProfileValues = z.infer<typeof profileFields>;
export type DocumentValues = z.infer<typeof documentSchema>;
