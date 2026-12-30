import type { IdentityStatus, User } from "../auth/user";
import type { ApiResponse } from "../common/api-response";
import type { VerificationRequest } from "./verification";

export type ProfileResponse = ApiResponse<{
  user: User;
  missingProfileFields: string[];
  canSubmitVerification: boolean;
}>;

export type MyVerificationResponse = ApiResponse<{
  identityStatus: IdentityStatus;
  missingProfileFields: string[];
  canSubmitVerification: boolean;
  latestRequest: VerificationRequest | null;
}>;

export type SubmitVerificationResponse = ApiResponse<{
  identityStatus: IdentityStatus;
  verification: VerificationRequest;
}>;