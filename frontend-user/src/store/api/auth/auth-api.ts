import { baseApi } from "../base-api";

import type { GetCategoriesResponse } from "@/types/categories";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // TEMPORARY: only to check that the redux store works
    getCategories: builder.query<GetCategoriesResponse, void>({
      query: () => "/categories",
    }),

    // login, register and logout will be added here later
  }),
});

export const { useGetCategoriesQuery } = authApi;
