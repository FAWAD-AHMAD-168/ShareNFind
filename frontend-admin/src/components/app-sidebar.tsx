"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboardIcon, TagsIcon, BadgeCheckIcon, PackageIcon } from "lucide-react";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAppSelector } from "@/store/hooks";

// Add a line here each time you build a new page
const links = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "Verifications", href: "/dashboard/verifications", icon: BadgeCheckIcon },
  { title: "Categories", href: "/dashboard/categories", icon: TagsIcon },
  { title: "Items", href: "/dashboard/items", icon: PackageIcon },
];

export function AppSidebar() {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" aria-label="ShareNFind Admin dashboard" className="hover:bg-muted transition-all duration-400" />}>
              <Image src="/images/logo-mark.png" alt="" width={32} height={32} className="size-8 shrink-0" />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-xl font-bold">ShareNFind</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarMenu className="gap-2">
            {links.map(({ title, href, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  tooltip={title}
                  isActive={isActive(href)}
                  render={<Link href={href} />}
                  className="transition-[width,height,padding,background-color,color] duration-300 ease-in-out [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-110"
                >
                  <Icon />
                  <span>{title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {user && (
          <NavUser
            user={{
              name: user.profile?.fullName || "Admin",
              email: user.email,
              avatar: user.profile?.avatarUrl ?? undefined,
            }}
          />
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
