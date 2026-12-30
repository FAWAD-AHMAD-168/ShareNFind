import type { VerificationStatusFilter } from "./verification";

export type GetVerificationsRequest = {
  status: VerificationStatusFilter;
  page: number;
};

export type RejectVerificationRequest = {
  requestId: string;
  reason: string;
};
