import type { User } from "@/types/auth";

export const LOGIN_ROUTE = "/login";
export const VERIFICATION_ROUTE = "/verification";
export const HOME_ROUTE = "/test-user"; // temporary, change to "/" when the home page is ready

export const getAfterLoginRoute = (user: User) =>
  user.identityStatus === "APPROVED" ? HOME_ROUTE : VERIFICATION_ROUTE;
