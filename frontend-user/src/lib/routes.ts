import type { User } from "@/types/auth";

export const LOGIN_ROUTE = "/login";
export const VERIFICATION_ROUTE = "/verification";
export const HOME_ROUTE = "/"; 

export const getAfterLoginRoute = (user: User) =>
  user.identityStatus === "APPROVED" ? HOME_ROUTE : VERIFICATION_ROUTE;
