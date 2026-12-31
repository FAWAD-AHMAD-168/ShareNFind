import type { Affiliation } from "../auth/user";

export type UsageType = "CAMPUS_ONLY" | "ANYWHERE";
export type BorrowingType = "FREE" | "PAID";
export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ListingStatusFilter = ListingStatus | "ALL";

export type ItemOwner = {
  userId: string;
  fullName: string | null;
  department: string | null;
  affiliation: Affiliation;
  avatarUrl: string | null;
};

// Cards on the home and browse pages
export type ItemSummary = {
  itemId: string;
  title: string;
  coverImageUrl: string | null;
  category: { categoryId: string; name: string; slug: string; isActive?: boolean } | null;
  usageType: UsageType;
  borrowingType: BorrowingType;
  fee: number;
  feeUnit: "PER_USE" | "PER_DAY" | null;
  maxBorrowDays: number | null;
  owner: ItemOwner | null;
  isMine: boolean;
  createdAt: string;
};

// Only the owner receives these
type ManagementFields = {
  approvalStatus: ListingStatus;
  rejectionReason: string | null;
  isAvailable: boolean;
  reviewedAt: string | null;
  updatedAt: string;
};

export type ItemDetails = ItemSummary & {
  description: string;
  images: string[];
} & Partial<ManagementFields>;

export type MyItem = ItemSummary & {
  description: string;
  images: string[];
} & ManagementFields;
