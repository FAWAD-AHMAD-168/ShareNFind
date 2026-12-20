"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    // POST /api/auth/logout → backend ends the session and clears the cookies
    await logout();
    router.replace("/login");
  };

  return (
    <Button variant="outline" size="sm" onClick={handleLogout} disabled={loggingOut}>
      {loggingOut ? "Logging out…" : "Logout"}
    </Button>
  );
}
