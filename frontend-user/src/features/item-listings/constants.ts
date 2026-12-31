import type {
  BorrowingType,
  ItemFilters,
  ItemOrderBy,
  ItemSummary,
  ListingStatusFilter,
  UsageType,
} from "@/types/item-listings";

// Keep these values the same as item-config.js in the backend
export const FEE_RULES = {
  CAMPUS_ONLY: { unit: "per use", min: 50, max: 500 },
  ANYWHERE: { unit: "per day", min: 100, max: 1000 },
};
export const MAX_BORROW_DAYS = 7;
export const MAX_ITEM_IMAGES = 4;
export const MAX_FEE_FILTER = 100000;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_SIZE_MB = 4;

export const ITEMS_PER_PAGE = 12;

export const USAGE_LABELS: Record<UsageType, string> = {
  CAMPUS_ONLY: "On campus only",
  ANYWHERE: "Anywhere",
};

export const USAGE_OPTIONS: { label: string; value: UsageType }[] = [
  { label: USAGE_LABELS.CAMPUS_ONLY, value: "CAMPUS_ONLY" },
  { label: USAGE_LABELS.ANYWHERE, value: "ANYWHERE" },
];

export const BORROWING_OPTIONS: { label: string; value: BorrowingType }[] = [
  { label: "Free", value: "FREE" },
  { label: "Paid", value: "PAID" },
];

export const ORDER_OPTIONS: { label: string; value: ItemOrderBy }[] = [
  { label: "Newest first", value: "latest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Lowest fee", value: "fee_asc" },
  { label: "Highest fee", value: "fee_desc" },
];

export const BORROW_DAY_OPTIONS = Array.from({ length: MAX_BORROW_DAYS }, (_, index) => ({
  label: index === 0 ? "1 day" : `${index + 1} days`,
  value: String(index + 1),
}));

export const LISTING_STATUSES: ListingStatusFilter[] = ["ALL", "PENDING", "APPROVED", "REJECTED"];

export const DEFAULT_FILTERS: ItemFilters = {
  keyword: "",
  category: "all",
  usageType: "ALL",
  borrowingType: "ALL",
  orderBy: "latest",
  page: 1,
};

export function getFeeLabel({ borrowingType, fee, feeUnit }: Pick<ItemSummary, "borrowingType" | "fee" | "feeUnit">) {
  if (borrowingType === "FREE") return "Free";
  return `Rs. ${fee} ${feeUnit === "PER_DAY" ? "per day" : "per use"}`;
}
