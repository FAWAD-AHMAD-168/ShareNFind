import type { ApiResponse } from "../common/api-response";
import type { Pagination } from "../common/pagination";
import type { ItemDetails, ItemSummary, MyItem } from "./item-listing";

export type GetItemsResponse = ApiResponse<{ items: ItemSummary[]; pagination: Pagination }>;
export type GetItemResponse = ApiResponse<{ item: ItemDetails }>;
export type GetMyItemsResponse = ApiResponse<{ items: MyItem[]; pagination: Pagination }>;
export type MyItemResponse = ApiResponse<{ item: MyItem }>;
export type DeleteItemResponse = ApiResponse<null>;
