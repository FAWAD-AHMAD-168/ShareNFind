"use client";

import { useRouter } from "next/navigation";
import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageNavigation } from "@/components/shared/page-navigation";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemsQuery } from "@/store/api/item-listings/item-listings-api";
import type { ItemFilters } from "@/types/item-listings";

import { ITEMS_PER_PAGE } from "../constants";
import { toItemsUrl } from "../filters";
import { ItemFiltersForm } from "./item-filters-form";
import { ItemGrid, ItemGridSkeleton } from "./item-grid";

// The filters live in the address, so links and the back button keep them
export function ItemsBrowser({ filters }: { filters: ItemFilters }) {
  const router = useRouter();
  const { currentData, error, isFetching, refetch } = useGetItemsQuery(
    { ...filters, limit: ITEMS_PER_PAGE },
    { refetchOnMountOrArgChange: true },
  );

  const items = currentData?.data.items ?? [];
  const pagination = currentData?.data.pagination;

  function updateFilters(changes: Partial<ItemFilters>) {
    router.push(toItemsUrl({ ...filters, page: 1, ...changes }));
  }

  function renderContent() {
    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load items"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (!currentData) return <ItemGridSkeleton count={8} />;

    if (items.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={SearchX}
          title="No items found"
          description="Try a different word or change your filters."
        />
      );
    }

    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {pagination?.total} {pagination?.total === 1 ? "item" : "items"} found
        </p>
        <ItemGrid items={items} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ItemFiltersForm
        // Refills the text fields when the address changes, e.g. with the back button
        key={`${filters.keyword}|${filters.minFee}|${filters.maxFee}`}
        filters={filters}
        onChange={updateFilters}
        onClear={() => router.push("/items")}
      />
      {renderContent()}
      <PageNavigation
        page={filters.page}
        totalPages={pagination?.totalPages ?? 1}
        onPageChange={(page) => updateFilters({ page })}
      />
    </div>
  );
}
