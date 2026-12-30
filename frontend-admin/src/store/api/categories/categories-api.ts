import type {
  CategoryResponse,
  DeleteCategoryResponse,
  GetCategoriesRequest,
  GetCategoriesResponse,
  SetCategoryStatusRequest,
  UpdateCategoryRequest,
} from "@/types/categories";

import { baseApi } from "../base-api";

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<GetCategoriesResponse, GetCategoriesRequest>({
      query: ({ status, search }) => ({
        url: "/admin/categories",
        params: { status, search: search || undefined },
      }),
      providesTags: ["Categories"],
    }),

    createCategory: builder.mutation<CategoryResponse, FormData>({
      query: (body) => ({ url: "/admin/categories", method: "POST", body }),
      invalidatesTags: ["Categories"],
    }),

    updateCategory: builder.mutation<CategoryResponse, UpdateCategoryRequest>({
      query: ({ categoryId, body }) => ({ url: `/admin/categories/${categoryId}`, method: "PATCH", body }),
      invalidatesTags: ["Categories"],
    }),

    setCategoryStatus: builder.mutation<CategoryResponse, SetCategoryStatusRequest>({
      query: ({ categoryId, isActive }) => ({
        url: `/admin/categories/${categoryId}/${isActive ? "activate" : "deactivate"}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Categories"],
    }),

    deleteCategory: builder.mutation<DeleteCategoryResponse, string>({
      query: (categoryId) => ({ url: `/admin/categories/${categoryId}`, method: "DELETE" }),
      invalidatesTags: ["Categories"],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useSetCategoryStatusMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
