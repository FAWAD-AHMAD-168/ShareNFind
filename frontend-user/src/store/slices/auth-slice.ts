import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { User } from "@/types/auth";

type AuthState = {
  user: User | null;
  pendingEmail: string | null; // waiting for email verification
};

const initialState: AuthState = {
  user: null,
  pendingEmail: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.pendingEmail = null;
    },
    clearUser: (state) => {
      state.user = null;
    },
    setPendingEmail: (state, action: PayloadAction<string>) => {
      state.pendingEmail = action.payload;
    },
  },
});

export const { setUser, clearUser, setPendingEmail } = authSlice.actions;
export default authSlice.reducer;
