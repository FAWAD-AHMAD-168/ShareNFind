import type { ReactNode } from "react";

import { GuestGuard } from "@/features/auth/guards/guest-guard";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <GuestGuard>{children}</GuestGuard>;
}
