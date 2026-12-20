import axios from "axios";

// One error item from the backend. Validation errors have field + message;
// other errors usually have a code (e.g. "OTP_COOLDOWN") and sometimes extra details.
interface BackendErrorItem {
  field?: string;
  message?: string;
  code?: string;
  [key: string]: unknown;
}

// Shape of every error response from the backend (see backend error-handler.js)
interface BackendErrorBody {
  statusCode?: number;
  message?: string;
  errors?: BackendErrorItem[];
}

export interface ParsedApiError {
  /** A message that is safe to show to the user */
  message: string;
  /** HTTP status, or null when the server could not be reached */
  status: number | null;
  /** First error code from the backend, e.g. "EMAIL_NOT_VERIFIED" */
  code: string | null;
  /** Validation messages by field name, e.g. { email: "Use your @uog.edu.pk university email" } */
  fieldErrors: Record<string, string>;
  /** The full error item that carried the code (e.g. { code: "OTP_INVALID", attemptsLeft: 3 }) */
  details: BackendErrorItem;
}

const GENERIC_MESSAGE = "Something went wrong. Please try again.";
const NETWORK_MESSAGE =
  "Cannot reach the server. Please check that the backend is running and try again.";

export function parseApiError(error: unknown): ParsedApiError {
  const parsed: ParsedApiError = {
    message: GENERIC_MESSAGE,
    status: null,
    code: null,
    fieldErrors: {},
    details: {},
  };

  if (!axios.isAxiosError<BackendErrorBody>(error)) {
    return parsed;
  }

  // No response at all: backend not running, wrong URL, or blocked by CORS
  if (!error.response) {
    parsed.message = NETWORK_MESSAGE;
    return parsed;
  }

  const body = error.response.data;
  const items = Array.isArray(body?.errors) ? body.errors : [];

  parsed.status = error.response.status;
  parsed.message = body?.message || GENERIC_MESSAGE;

  for (const item of items) {
    if (item.field && item.message && !parsed.fieldErrors[item.field]) {
      parsed.fieldErrors[item.field] = item.message;
    }
    if (item.code && !parsed.code) {
      parsed.code = item.code;
      parsed.details = item;
    }
  }

  // "Validation failed" is not helpful on its own, so show the actual field messages
  const fieldMessages = Object.values(parsed.fieldErrors);
  if (parsed.status === 422 && fieldMessages.length > 0) {
    parsed.message = fieldMessages.join(" ");
  }

  return parsed;
}
