"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { getApiError } from "@/lib/get-api-error";
import { LOGIN_ROUTE } from "@/lib/routes";
import { useLogoutMutation } from "@/store/api/auth/auth-api";
import { useAppSelector } from "@/store/hooks";

export function UserMenu() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();

  if (!user) return null;

  const name = user.profile.fullName ?? "Member";

  async function handleLogout() {
    try {
      const response = await logout().unwrap();
      toast.success(response.message);
      router.replace(LOGIN_ROUTE);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="rounded-full p-0" aria-label="Open profile menu" />}
      >
        <Avatar>
          <AvatarImage src={user.profile.avatarUrl ?? undefined} alt="" />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block truncate text-sm text-foreground">{name}</span>
            <span className="block truncate font-normal">{user.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {/* Stays open so the loading state is visible */}
        <DropdownMenuItem closeOnClick={false} disabled={isLoading} onClick={handleLogout}>
          {isLoading ? <Spinner className="size-4" /> : <LogOut />}
          {isLoading ? "Logging out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
