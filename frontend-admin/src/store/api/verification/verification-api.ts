import type {
  GetVerificationsRequest,
  GetVerificationsResponse,
  RejectVerificationRequest,
  VerificationResponse,
} from "@/types/verification";

import { baseApi } from "../base-api";

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVerifications: builder.query<GetVerificationsResponse, GetVerificationsRequest>({
      query: (params) => ({ url: "/admin/verifications", params }),
      providesTags: ["Verification"],
    }),

    getVerification: builder.query<VerificationResponse, string>({
      query: (requestId) => `/admin/verifications/${requestId}`,
      providesTags: ["Verification"],
    }),

    approveVerification: builder.mutation<VerificationResponse, string>({
      query: (requestId) => ({ url: `/admin/verifications/${requestId}/approve`, method: "PATCH" }),
      invalidatesTags: ["Verification"],
    }),

    rejectVerification: builder.mutation<VerificationResponse, RejectVerificationRequest>({
      query: ({ requestId, reason }) => ({
        url: `/admin/verifications/${requestId}/reject`,
        method: "PATCH",
        body: { reason },
      }),
      invalidatesTags: ["Verification"],
    }),
  }),
});

export const {
  useGetVerificationsQuery,
  useGetVerificationQuery,
  useApproveVerificationMutation,
  useRejectVerificationMutation,
} = verificationApi;
