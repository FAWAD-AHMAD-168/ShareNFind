import type {
  MyVerificationResponse,
  ProfileResponse,
  SubmitVerificationResponse,
  UpdateProfileRequest,
} from "@/types/verification";

import { setUser } from "../../slices/auth-slice";
import { baseApi } from "../base-api";

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyVerification: builder.query<MyVerificationResponse, void>({
      query: () => "/verification/me",
      providesTags: ["Verification"],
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
