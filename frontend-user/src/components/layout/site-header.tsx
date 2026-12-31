"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

import { UserMenu } from "./user-menu";

// Add a line here each time you build a new page
const links = [
  { title: "Home", href: "/" },
  { title: "Browse items", href: "/items" },
  { title: "My listings", href: "/my-listings" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const renderLinks = (className: string) =>
    links.map(({ title, href }) => (
      <Link
        key={href}
        href={href}
        aria-current={isActive(href) ? "page" : undefined}
        onClick={() => setIsMenuOpen(false)}
        className={cn(
          "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
          isActive(href) ? "bg-accent text-primary" : "text-muted-foreground",
          className,
        )}
      >
        {title}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 md:gap-6 md:px-6">
        <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation menu" />}
          >
            <Menu />
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>ShareNFind</SheetTitle>
            </SheetHeader>
            <nav aria-label="Main" className="flex flex-col gap-1 px-4">
              {renderLinks("text-base")}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-2" aria-label="ShareNFind home">
          <Image src="/images/logo-mark.png" alt="" width={32} height={32} className="size-8" />
          <span className="text-lg font-bold">ShareNFind</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {renderLinks("")}
        </nav>

        <div className="ml-auto">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
