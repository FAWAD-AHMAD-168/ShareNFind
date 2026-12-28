import type { ApiErrorResponse } from "@/types/common/api-error";

type RequestError = {
  status?: number | string;
  data?: Partial<ApiErrorResponse>;
};

export function getApiError(error: unknown) {
  const { status, data } = (error ?? {}) as RequestError;
  const errors = data?.errors ?? [];

  const fallback =
    status === "FETCH_ERROR"
      ? "Couldn't reach the server. Check your connection and try again."
      : "Something went wrong. Please try again.";

  return {
    status,
    message: data?.message ?? fallback,
    code: errors[0]?.code,
    errors,
  };
}
