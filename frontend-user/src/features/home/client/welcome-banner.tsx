"use client";

import Link from "next/link";
import { cn } from "cn";
import { Plus, Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";

export function WelcomeBanner() {
  const fullName = useAppSelector((state) => state.auth.user?.profile.fullName);

  return (
    <section className="space-y-6 rounded-2xl bg-primary px-6 py-10 text-primary-foreground md:px-12 md:py-14">
      <div className="max-w-xl space-y-3">
        <h1 className="text-3xl font-bold text-balance md:text-4xl">
          {fullName ? `Welcome back, ${fullName}` : "Welcome back"}
        </h1>
        <p className="text-balance md:text-lg">
          Borrow what you need from people at your university, and lend what you&apos;re not using.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/items" className={buttonVariants({ variant: "secondary" })}>
          <Search /> Browse items
        </Link>
        <Link
          href="/my-listings/new"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-dark hover:text-primary-foreground",
          )}
        >
          <Plus /> Add an item
        </Link>
      </div>
    </section>
  );
}
