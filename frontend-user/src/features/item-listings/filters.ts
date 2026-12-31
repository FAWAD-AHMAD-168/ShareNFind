import type { ItemFilters } from "@/types/item-listings";

import { BORROWING_OPTIONS, DEFAULT_FILTERS, MAX_FEE_FILTER, ORDER_OPTIONS, USAGE_OPTIONS } from "./constants";

export type SearchParams = Record<string, string | string[] | undefined>;

const toText = (value: SearchParams[string]) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

const toFee = (value: SearchParams[string]) => {
  const text = toText(value);
  const fee = Number(text);
  return text !== "" && Number.isInteger(fee) && fee >= 0 && fee <= MAX_FEE_FILTER ? fee : undefined;
};

export const toPage = (value: SearchParams[string]) => Math.max(1, Math.floor(Number(toText(value))) || 1);

// Reads the filters from the address. Wrong values fall back to the defaults.
export function parseFilters(params: SearchParams): ItemFilters {
  const category = toText(params.category);
  const minFee = toFee(params.minFee);
  const maxFee = toFee(params.maxFee);

  return {
    keyword: toText(params.keyword).slice(0, 50),
    category: /^[a-z0-9-]{1,60}$/.test(category) ? category : DEFAULT_FILTERS.category,
    usageType: USAGE_OPTIONS.find(({ value }) => value === params.usageType)?.value ?? "ALL",
    borrowingType: BORROWING_OPTIONS.find(({ value }) => value === params.borrowingType)?.value ?? "ALL",
    minFee,
    maxFee: minFee !== undefined && maxFee !== undefined && maxFee < minFee ? undefined : maxFee,
    orderBy: ORDER_OPTIONS.find(({ value }) => value === params.orderBy)?.value ?? DEFAULT_FILTERS.orderBy,
    page: toPage(params.page),
  };
}

// Builds the address, leaving out filters that are not used
export function toItemsUrl(filters: ItemFilters) {
  const params = new URLSearchParams();

  for (const key of Object.keys(filters) as (keyof ItemFilters)[]) {
    const value = filters[key];
    if (value !== undefined && value !== "" && value !== DEFAULT_FILTERS[key]) params.set(key, String(value));
  }

  const query = params.toString();
  return query ? `/items?${query}` : "/items";
}
