import type { ListingStatusFilter } from "./item-listing";

export type GetItemsRequest = {
  status: ListingStatusFilter;
  keyword: string;
  page: number;
};

export type RejectItemRequest = {
  itemId: string;
  reason: string;
};
