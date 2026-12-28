import {
  createApi,
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { getApiError } from "@/lib/get-api-error";

import { clearUser } from "../slices/auth-slice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  credentials: "include", // sends the auth cookies
});

type QueryResult = Awaited<ReturnType<typeof rawBaseQuery>>;

const REFRESH_CODES = ["TOKEN_EXPIRED", "NO_ACCESS_TOKEN"];

// Shared, so several failed requests trigger only one refresh
let refreshRequest: Promise<QueryResult> | null = null;

function refreshSession(api: BaseQueryApi, extraOptions: object) {
  refreshRequest ??= Promise.resolve(rawBaseQuery({ url: "/auth/refresh", method: "POST" }, api, extraOptions)).finally(
    () => {
      refreshRequest = null;
    },
  );

  return refreshRequest;
}

const baseQueryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (!result.error) return result;

  const { status, code } = getApiError(result.error);

  if (code && REFRESH_CODES.includes(code)) {
    const refreshResult = await refreshSession(api, extraOptions);

    if (!refreshResult.error) {
      return rawBaseQuery(args, api, extraOptions); // retry the original request
    }

    // Keep the user on network errors, clear them only when the session has ended
    const refreshStatus = refreshResult.error.status;
    if (refreshStatus === 401 || refreshStatus === 403) {
      api.dispatch(clearUser());
    }
    return refreshResult;
  }

  if (status === 401 && code !== "INVALID_CREDENTIALS") {
    api.dispatch(clearUser());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithRefresh,
  tagTypes: ["Auth", "Categories", "ItemListings"],
  endpoints: () => ({}),
});

//BASE API BASE API BASE API BASE API

// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// import type { RootState } from "../store";

// export const baseApi = createApi({
//   reducerPath: "api",
//   baseQuery: fetchBaseQuery({
//     baseUrl: process.env.NEXT_PUBLIC_API_URL,
//     credentials: "include",
//     prepareHeaders: (headers, { getState }) => {
//       const { accessToken } = (getState() as RootState).auth;
//       if (accessToken) {
//         headers.set("Authorization", `Bearer ${accessToken}`);
//       }
//       return headers;
//     },
//   }),
//   tagTypes: ["Auth"],
//   endpoints: () => ({}),
// });
