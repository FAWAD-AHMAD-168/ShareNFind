import type { ApiResponse } from "../common/api-response";
import type { Pagination } from "../common/pagination";
import type { VerificationRequest } from "./verification";

export type GetVerificationsResponse = ApiResponse<{
  items: VerificationRequest[];
  pagination: Pagination;
}>;

export type VerificationResponse = ApiResponse<{ verification: VerificationRequest }>;
