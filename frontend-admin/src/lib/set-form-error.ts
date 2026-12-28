import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import type { ApiErrorItem } from "@/types/common/api-error";

// Returns true if at least one error was shown under a field
export function setFormErrors<T extends FieldValues>(errors: ApiErrorItem[], values: T, setError: UseFormSetError<T>) {
  let hasFieldError = false;

  for (const { field, message } of errors) {
    if (field && message && field in values) {
      setError(field as Path<T>, { message });
      hasFieldError = true;
    }
  }

  return hasFieldError;
}
