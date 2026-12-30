import type { CategoryStatusFilter } from "./category";

export type GetCategoriesRequest = {
  status: CategoryStatusFilter;
  search: string;
};

export type UpdateCategoryRequest = {
  categoryId: string;
  body: FormData;
};

export type SetCategoryStatusRequest = {
  categoryId: string;
  isActive: boolean;
};
