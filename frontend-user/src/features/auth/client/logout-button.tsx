"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/get-api-error";
import { useLogoutMutation } from "@/store/api/auth/auth-api";

export function LogoutButton() {
  const router = useRouter();
  const [logout, { isLoading }] = useLogoutMutation();

  async function handleLogout() {
    try {
      const response = await logout().unwrap();
      toast.success(response.message);
      router.replace("/login");
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  }

  return (
    <Button variant="outline" isLoading={isLoading} onClick={handleLogout}>
      {!isLoading && <LogOut />}
      {isLoading ? "Logging out..." : "Log out"}
    </Button>
  );
}
