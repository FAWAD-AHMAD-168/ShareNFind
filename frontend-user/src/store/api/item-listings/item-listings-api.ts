import type {
  DeleteItemResponse,
  GetItemResponse,
  GetItemsRequest,
  GetItemsResponse,
  GetMyItemsRequest,
  GetMyItemsResponse,
  MyItemResponse,
  SetAvailabilityRequest,
  UpdateItemRequest,
} from "@/types/item-listings";

import { baseApi } from "../base-api";

export const itemListingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getItems: builder.query<GetItemsResponse, GetItemsRequest>({
      // Empty filters become undefined, so they are left out of the address
      query: ({ keyword, ...filters }) => ({ url: "/items", params: { ...filters, keyword: keyword || undefined } }),
      providesTags: ["ItemListings"],
    }),

    getItem: builder.query<GetItemResponse, string>({
      query: (itemId) => `/items/${itemId}`,
      providesTags: ["ItemListings"],
    }),

    getMyItems: builder.query<GetMyItemsResponse, GetMyItemsRequest>({
      query: (params) => ({ url: "/items/mine", params }),
      providesTags: ["ItemListings"],
    }),

    createItem: builder.mutation<MyItemResponse, FormData>({
      query: (body) => ({ url: "/items", method: "POST", body }),
      invalidatesTags: (result) => (result ? ["ItemListings"] : []),
    }),

    updateItem: builder.mutation<MyItemResponse, UpdateItemRequest>({
      query: ({ itemId, body }) => ({ url: `/items/${itemId}`, method: "PATCH", body }),
      invalidatesTags: (result) => (result ? ["ItemListings"] : []),
    }),

    setItemAvailability: builder.mutation<MyItemResponse, SetAvailabilityRequest>({
      query: ({ itemId, isAvailable }) => ({
        url: `/items/${itemId}/availability`,
        method: "PATCH",
        body: { isAvailable },
      }),
      invalidatesTags: (result) => (result ? ["ItemListings"] : []),
    }),

    deleteItem: builder.mutation<DeleteItemResponse, string>({
      query: (itemId) => ({ url: `/items/${itemId}`, method: "DELETE" }),
      invalidatesTags: (result) => (result ? ["ItemListings"] : []),
    }),
  }),
});

export const {
  useGetItemsQuery,
  useGetItemQuery,
  useGetMyItemsQuery,
  useCreateItemMutation,
  useUpdateItemMutation,
  useSetItemAvailabilityMutation,
  useDeleteItemMutation,
} = itemListingsApi;
