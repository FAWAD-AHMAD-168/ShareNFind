import type { ApiResponse } from "../common/api-response";
import type { Pagination } from "../common/pagination";
import type { AdminItem } from "./item-listing";

export type GetItemsResponse = ApiResponse<{ items: AdminItem[]; pagination: Pagination }>;
export type ItemResponse = ApiResponse<{ item: AdminItem }>;
