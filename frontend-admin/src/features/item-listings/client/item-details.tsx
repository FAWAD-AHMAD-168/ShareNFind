"use client";

import { format } from "date-fns";

import { ErrorState } from "@/components/shared/error-state";
import { ImageCarousel } from "@/components/shared/image-carousel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemQuery } from "@/store/api/item-listings/item-listings-api";

import { USAGE_LABELS, getFeeLabel } from "../constants";
import { ApproveItemButton } from "./approve-item-button";
import { ListingStatusBadge } from "./listing-status-badge";
import { RejectItemDialog } from "./reject-item-dialog";

const formatDate = (date: string) => format(new Date(date), "dd MMM yyyy, h:mm a");

export function ItemDetails({ itemId }: { itemId: string }) {
  const { data, error, isLoading, isFetching, refetch } = useGetItemQuery(itemId, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        className="border"
        title="Couldn't load this item"
        description={getApiError(error).message}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  const { item } = data.data;
  const { owner, category } = item;

  const details = [
    { label: "Owner", value: owner?.fullName ?? "Deleted user" },
    { label: "Email", value: owner?.email },
    { label: "Department", value: owner?.department },
    { label: "Category", value: category && !category.isActive ? `${category.name} (inactive)` : category?.name },
    { label: "Fee", value: getFeeLabel(item) },
    { label: "Where it can be used", value: USAGE_LABELS[item.usageType] },
    ...(item.maxBorrowDays ? [{ label: "Maximum days", value: item.maxBorrowDays }] : []),
    { label: "Available", value: item.isAvailable ? "Yes" : "No, turned off by the owner" },
    { label: "Added", value: formatDate(item.createdAt) },
    ...(item.reviewedAt
      ? [
          { label: "Reviewed", value: formatDate(item.reviewedAt) },
          { label: "Reviewed by", value: item.reviewedBy?.fullName ?? item.reviewedBy?.email },
        ]
      : []),
    ...(item.rejectionReason ? [{ label: "Rejection reason", value: item.rejectionReason }] : []),
  ];

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <ImageCarousel images={item.images} title={item.title} />

        <Card>
          <CardHeader className="flex items-start justify-between gap-4">
            <CardTitle className="text-lg break-words">{item.title}</CardTitle>
            <ListingStatusBadge status={item.approvalStatus} />
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm break-words whitespace-pre-line text-muted-foreground">{item.description}</p>
            <dl className="space-y-3 text-sm">
              {details.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium break-words">{value ?? "Not added"}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      {item.approvalStatus === "PENDING" && (
        <div className="flex justify-end gap-3">
          <RejectItemDialog itemId={itemId} />
          <ApproveItemButton itemId={itemId} title={item.title} />
        </div>
      )}
    </div>
  );
}
