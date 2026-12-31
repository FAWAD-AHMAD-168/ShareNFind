"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PackageOpen } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageNavigation } from "@/components/shared/page-navigation";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiError } from "@/lib/get-api-error";
import { useGetMyItemsQuery } from "@/store/api/item-listings/item-listings-api";
import type { ListingStatusFilter } from "@/types/item-listings";

import { MyListingRow } from "./my-listing-row";

type MyListingsProps = {
  status: ListingStatusFilter;
  page: number;
};

export function MyListings({ status, page }: MyListingsProps) {
  const router = useRouter();
  const { currentData, error, isFetching, refetch } = useGetMyItemsQuery(
    { status, page },
    { refetchOnMountOrArgChange: true }, // the admin may have reviewed an item since the last visit
  );
  const items = currentData?.data.items ?? [];

  function goTo(nextStatus: string, nextPage = 1) {
    router.push(`/my-listings?status=${nextStatus}&page=${nextPage}`);
  }

  function renderContent() {
    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load your listings"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (!currentData) {
      return (
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-36 rounded-xl" />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={PackageOpen}
          title={status === "ALL" ? "No listings yet" : "No items here"}
          description={
            status === "ALL"
              ? "Add your first item to start sharing with your university."
              : "Your items with this status will show up here."
          }
          action={
            status === "ALL" ? (
              <Link href="/my-listings/new" className={buttonVariants()}>
                Add an item
              </Link>
            ) : undefined
          }
        />
      );
    }

    return (
      <ul className="space-y-4">
        {items.map((item) => (
          <MyListingRow key={item.itemId} item={item} />
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={status} onValueChange={(value) => goTo(String(value))}>
        <TabsList>
          <TabsTrigger value="ALL">All</TabsTrigger>
          <TabsTrigger value="PENDING">In review</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
        </TabsList>
      </Tabs>
      {renderContent()}
      <PageNavigation
        page={page}
        totalPages={currentData?.data.pagination.totalPages ?? 1}
        onPageChange={(nextPage) => goTo(status, nextPage)}
      />
    </div>
  );
}
