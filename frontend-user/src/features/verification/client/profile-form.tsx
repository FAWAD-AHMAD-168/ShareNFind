"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormInput } from "@/components/shared/form-input";
import { FormSelect } from "@/components/shared/form-select";
import { FormTextarea } from "@/components/shared/form-textarea";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useUpdateProfileMutation } from "@/store/api/verification/verification-api";
import type { User } from "@/types/auth";

import {
  EMPLOYEE_DEPARTMENT_OPTIONS,
  PROGRAM_OPTIONS,
  SEMESTER_OPTIONS,
  STUDENT_DEPARTMENT_OPTIONS,
} from "../constants";
import { employeeProfileSchema, studentProfileSchema, type ProfileValues } from "../schemas";

type ProfileFormProps = {
  user: User;
  onSaved: () => void;
};

export function ProfileForm({ user, onSaved }: ProfileFormProps) {
  const isStudent = user.affiliation === "STUDENT";
  const { profile } = user;
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const { control, handleSubmit, setError } = useForm<ProfileValues>({
    resolver: zodResolver(isStudent ? studentProfileSchema : employeeProfileSchema),
    defaultValues: {
      fullName: profile.fullName ?? "",
      universityIdNumber: profile.universityIdNumber ?? "",
      department: profile.department ?? "",
      program: profile.program ?? "",
      semester: profile.semester ? String(profile.semester) : "",
      designation: profile.designation ?? "",
      phone: profile.phone ?? "",
      bio: profile.bio ?? "",
    },
  });

  async function onSubmit(values: ProfileValues) {
    const { program, semester, designation, ...common } = values;

    try {
      const response = await updateProfile(
        isStudent ? { ...common, program, semester: Number(semester) } : { ...common, designation },
      ).unwrap();
      toast.success(response.message);
      onSaved();
    } catch (error) {
      const { message, errors } = getApiError(error);
      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormInput
          control={control}
          name="fullName"
          label="Full name"
          placeholder="As written on your ID card"
          autoComplete="name"
        />

        <FormInput
          control={control}
          name="universityIdNumber"
          label={isStudent ? "Roll number" : "Employee number"}
          placeholder={isStudent ? "e.g. 21011519-001" : "As written on your ID card"}
        />

        <FormSelect
          control={control}
          name="department"
          label="Department"
          placeholder="Choose your department"
          options={isStudent ? STUDENT_DEPARTMENT_OPTIONS : EMPLOYEE_DEPARTMENT_OPTIONS}
        />

        {isStudent ? (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <FormSelect
              control={control}
              name="program"
              label="Program"
              placeholder="Choose your program"
              options={PROGRAM_OPTIONS}
            />
            <FormSelect
              control={control}
              name="semester"
              label="Semester"
              placeholder="Choose your semester"
              options={SEMESTER_OPTIONS}
            />
          </div>
        ) : (
          <FormInput control={control} name="designation" label="Designation" placeholder="e.g. Lecturer" />
        )}

        <FormInput
          control={control}
          name="phone"
          label="Phone (optional)"
          type="tel"
          placeholder="03001234567"
          autoComplete="tel"
        />

        <FormTextarea control={control} name="bio" label="Bio (optional)" placeholder="A short introduction" />

        <Button type="submit" isLoading={isLoading} className="w-full">
          {isLoading ? "Saving..." : "Save and continue"}
        </Button>
      </FieldGroup>
    </form>
  );
}
