import type { ApiResponse } from "../common/api-response";
import type { Category } from "./category";

export type GetCategoriesResponse = ApiResponse<{ categories: Category[] }>;
