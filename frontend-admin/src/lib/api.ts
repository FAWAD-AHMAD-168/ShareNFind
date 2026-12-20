import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

// Backend address. Uses NEXT_PUBLIC_API_URL if it is set, otherwise the local backend.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

// The backend keeps the login in httpOnly cookies, so every request must send cookies.
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

/* ---------- Session-expired notification ---------- */

// The AuthProvider registers a function here so it hears when a session could not be renewed.
let sessionExpiredHandler: (() => void) | null = null;

export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  sessionExpiredHandler = handler;
};

/* ---------- Automatic session refresh ---------- */

// When the access token has expired the backend answers 401 TOKEN_EXPIRED.
// The access cookie expires at the same moment as the token, so the browser often
// deletes it first and the backend answers 401 NO_ACCESS_TOKEN instead. Both mean
// "try to refresh the session".
const REFRESHABLE_CODES = new Set(["TOKEN_EXPIRED", "NO_ACCESS_TOKEN"]);

// Never refresh-and-retry these: they either create a session themselves or are the refresh call.
const NO_RETRY_PATHS = [
  "/auth/register",
  "/auth/verify-email",
  "/auth/resend-verification-otp",
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
];

type RetriableRequestConfig = InternalAxiosRequestConfig & { _retried?: boolean };

interface BackendErrorBody {
  errors?: { code?: string }[];
}

// If several requests fail at the same time, they all wait for one refresh call.
let refreshPromise: Promise<void> | null = null;

const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = api
      .post("/auth/refresh")
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<BackendErrorBody>) => {
    const config = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.errors?.[0]?.code;
    const url = config?.url ?? "";

    const shouldRefresh =
      config &&
      status === 401 &&
      code !== undefined &&
      REFRESHABLE_CODES.has(code) &&
      !config._retried &&
      !NO_RETRY_PATHS.some((path) => url.startsWith(path));

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    config._retried = true;

    try {
      await refreshSession();
    } catch {
      // Refresh failed: the session is over. Tell the AuthProvider, then report the original error.
      sessionExpiredHandler?.();
      return Promise.reject(error);
    }

    // Retry the original request once, now with the new access cookie
    return api(config);
  },
);
