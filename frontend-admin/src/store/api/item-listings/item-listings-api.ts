import type { GetItemsRequest, GetItemsResponse, ItemResponse, RejectItemRequest } from "@/types/item-listings";

import { baseApi } from "../base-api";

export const itemListingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getItems: builder.query<GetItemsResponse, GetItemsRequest>({
      query: ({ keyword, ...params }) => ({
        url: "/admin/items",
        params: { ...params, keyword: keyword || undefined },
      }),
      providesTags: ["ItemListings"],
    }),

    getItem: builder.query<ItemResponse, string>({
      query: (itemId) => `/admin/items/${itemId}`,
      providesTags: ["ItemListings"],
    }),

    approveItem: builder.mutation<ItemResponse, string>({
      query: (itemId) => ({ url: `/admin/items/${itemId}/approve`, method: "PATCH" }),
      invalidatesTags: ["ItemListings"],
    }),

    rejectItem: builder.mutation<ItemResponse, RejectItemRequest>({
      query: ({ itemId, reason }) => ({
        url: `/admin/items/${itemId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["ItemListings"],
    }),
  }),
});

export const { useGetItemsQuery, useGetItemQuery, useApproveItemMutation, useRejectItemMutation } = itemListingsApi;
