"use client";

import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemQuery } from "@/store/api/item-listings/item-listings-api";

import { ItemForm } from "./item-form";

export function EditItem({ itemId }: { itemId: string }) {
  const { data, error, isLoading, isFetching, refetch } = useGetItemQuery(itemId);

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Couldn't open this item"
        description={getApiError(error).message}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  const { item } = data.data;

  if (!item.isMine) {
    return <ErrorState title="This isn't your item" description="You can only edit items that you added." />;
  }

  return (
    <div className="space-y-6">
      {item.approvalStatus === "APPROVED" && (
        <p className="rounded-lg bg-warning-soft p-4 text-sm text-warning">
          If you change anything except the fee or the borrowing days, the item goes back to review and is hidden from
          browse until an admin approves it.
        </p>
      )}
      {item.approvalStatus === "REJECTED" && (
        <div className="space-y-1 rounded-lg bg-destructive-soft p-4 text-sm text-destructive">
          <p className="font-semibold">This item was rejected</p>
          <p>{item.rejectionReason ?? "Please check your item."} Save your changes to send it for review again.</p>
        </div>
      )}
      <ItemForm item={item} />
    </div>
  );
}
