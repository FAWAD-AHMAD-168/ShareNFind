import type { AccountStatus, Affiliation, IdentityStatus } from "../auth/user";

export type UsageType = "CAMPUS_ONLY" | "ANYWHERE";
export type BorrowingType = "FREE" | "PAID";
export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ListingStatusFilter = ListingStatus | "ALL";

export type AdminItem = {
  itemId: string;
  title: string;
  description: string;
  coverImageUrl: string | null;
  images: string[];
  category: { categoryId: string; name: string; slug: string; isActive: boolean } | null;
  usageType: UsageType;
  borrowingType: BorrowingType;
  fee: number;
  feeUnit: "PER_USE" | "PER_DAY" | null;
  maxBorrowDays: number | null;
  owner: {
    userId: string;
    fullName: string | null;
    department: string | null;
    affiliation: Affiliation;
    avatarUrl: string | null;
    email: string;
    accountStatus: AccountStatus;
    identityStatus: IdentityStatus;
  } | null;
  approvalStatus: ListingStatus;
  rejectionReason: string | null;
  isAvailable: boolean;
  reviewedBy: { userId: string; fullName: string | null; email: string } | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
