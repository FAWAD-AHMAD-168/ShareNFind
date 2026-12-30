import type { User } from "../auth/user";

export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type VerificationStatusFilter = VerificationStatus | "ALL";

export type VerificationRequest = {
  requestId: string;
  status: VerificationStatus;
  documentType: "UNIVERSITY_ID_CARD";
  documentFrontUrl: string | null;
  documentBackUrl: string | null;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: { userId: string; fullName: string | null; email: string } | null;
  user?: User;
};
