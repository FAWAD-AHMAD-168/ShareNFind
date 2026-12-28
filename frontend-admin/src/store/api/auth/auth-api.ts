import type {
  EmailRequest,
  LoginRequest,
  MessageResponse,
  ResetPasswordRequest,
  User,
  UserResponse,
} from "@/types/auth";

import { clearUser, setUser } from "../../slices/auth-slice";
import { baseApi } from "../base-api";

// Only admins count as logged in here
const saveAdmin = (user: User) => (user.role === "ADMIN" ? setUser(user) : clearUser());

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<UserResponse, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(saveAdmin(data.data.user));
        } catch {
          // The form shows the error
        }
      },
    }),

    getMe: builder.query<UserResponse, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(saveAdmin(data.data.user));
        } catch {
          // base-api clears the user when the session has ended
        }
      },
    }),

    forgotPassword: builder.mutation<MessageResponse, EmailRequest>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),

    resetPassword: builder.mutation<MessageResponse, ResetPasswordRequest>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),

    logout: builder.mutation<MessageResponse, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearUser());
          dispatch(baseApi.util.resetApiState()); // removes the old user's cached data
        } catch {
          // The logout button shows the error
        }
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useLogoutMutation,
} = authApi;
