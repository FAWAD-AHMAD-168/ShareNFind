import { createSlice } from "@reduxjs/toolkit";

type AuthState = {
  accessToken: string | null;
};

const initialState: AuthState = {
  accessToken: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearCredentials: () => initialState,
  },
});

export const { clearCredentials } = authSlice.actions;
export default authSlice.reducer;
