import type { BorrowingType, ListingStatusFilter, UsageType } from "./item-listing";

export type ItemOrderBy = "latest" | "oldest" | "fee_asc" | "fee_desc";

export type ItemFilters = {
  keyword: string;
  category: string; // a category slug, or "all"
  usageType: UsageType | "ALL";
  borrowingType: BorrowingType | "ALL";
  minFee?: number;
  maxFee?: number;
  orderBy: ItemOrderBy;
  page: number;
};

export type GetItemsRequest = Partial<ItemFilters> & { limit?: number };

export type GetMyItemsRequest = {
  status: ListingStatusFilter;
  page: number;
};

export type UpdateItemRequest = {
  itemId: string;
  body: FormData;
};

export type SetAvailabilityRequest = {
  itemId: string;
  isAvailable: boolean;
};
