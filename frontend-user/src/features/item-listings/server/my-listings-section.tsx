import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import type { ListingStatusFilter } from "@/types/item-listings";

import { MyListings } from "../client/my-listings";

type MyListingsSectionProps = {
  status: ListingStatusFilter;
  page: number;
};

export function MyListingsSection({ status, page }: MyListingsSectionProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">My listings</h1>
          <p className="text-muted-foreground">Manage the items you share.</p>
        </div>
        <Link href="/my-listings/new" className={buttonVariants()}>
          <Plus /> Add an item
        </Link>
      </div>
      <MyListings status={status} page={page} />
    </section>
  );
}
