"use client";

import Link from "next/link";
import { PackageOpen } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemsQuery } from "@/store/api/item-listings/item-listings-api";

import { ItemGrid, ItemGridSkeleton } from "./item-grid";

export function LatestItems() {
  const { data, error, isLoading, isFetching, refetch } = useGetItemsQuery(
    { limit: 8 },
    { refetchOnMountOrArgChange: true },
  );
  const items = data?.data.items ?? [];

  function renderContent() {
    if (isLoading) return <ItemGridSkeleton />;

    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load the latest items"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={PackageOpen}
          title="No items yet"
          description="Be the first to share something with your university."
        />
      );
    }

    return <ItemGrid items={items} />;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Latest items</h2>
        <Link href="/items" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          View all
        </Link>
      </div>
      {renderContent()}
    </section>
  );
}
