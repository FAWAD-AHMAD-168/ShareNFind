import type { ApiResponse } from "../common/api-response";
import type { Category } from "./category";

export type GetCategoriesResponse = ApiResponse<{ categories: Category[]; total: number }>;
export type CategoryResponse = ApiResponse<{ category: Category }>;
export type DeleteCategoryResponse = ApiResponse<null>;
