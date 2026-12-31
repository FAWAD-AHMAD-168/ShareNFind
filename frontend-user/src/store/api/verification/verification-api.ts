import type {
  MyVerificationResponse,
  ProfileResponse,
  SubmitVerificationResponse,
  UpdateProfileRequest,
} from "@/types/verification";

import { setUser } from "../../slices/auth-slice";
import type { RootState } from "../../store";
import { baseApi } from "../base-api";

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyVerification: builder.query<MyVerificationResponse, void>({
      query: () => "/verification/me",
      providesTags: ["Verification"],
      // Keeps the saved user in sync, so ApprovedGuard sees a new approval
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const { user } = (getState() as RootState).auth;
          const { identityStatus } = data.data;
          if (user && user.identityStatus !== identityStatus) dispatch(setUser({ ...user, identityStatus }));
        } catch {
          // The page shows the error
        }
      },
    }),

    updateProfile: builder.mutation<ProfileResponse, UpdateProfileRequest>({
      query: (body) => ({ url: "/users/me/profile", method: "PATCH", body }),
      invalidatesTags: ["Verification"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          // The form shows the error
        }
      },
    }),

    submitVerification: builder.mutation<SubmitVerificationResponse, FormData>({
      query: (body) => ({ url: "/verification", method: "POST", body }),
      invalidatesTags: ["Verification", "Auth"],
    }),
  }),
});

export const { useGetMyVerificationQuery, useUpdateProfileMutation, useSubmitVerificationMutation } = verificationApi;
