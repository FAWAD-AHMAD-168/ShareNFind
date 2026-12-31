import type { AdminItem, ListingStatusFilter, UsageType } from "@/types/item-listings";

export const LISTING_STATUSES: ListingStatusFilter[] = ["PENDING", "APPROVED", "REJECTED", "ALL"];

export const USAGE_LABELS: Record<UsageType, string> = {
  CAMPUS_ONLY: "On campus only",
  ANYWHERE: "Anywhere",
};

export function getFeeLabel({ borrowingType, fee, feeUnit }: Pick<AdminItem, "borrowingType" | "fee" | "feeUnit">) {
  if (borrowingType === "FREE") return "Free";
  return `Rs. ${fee} ${feeUnit === "PER_DAY" ? "per day" : "per use"}`;
}
