"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Pencil } from "lucide-react";

import { ErrorState } from "@/components/shared/error-state";
import { ImageCarousel } from "@/components/shared/image-carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemQuery } from "@/store/api/item-listings/item-listings-api";

import { USAGE_LABELS, getFeeLabel } from "../constants";
import { ListingStatusBadge } from "./listing-status-badge";

export function ItemDetails({ itemId }: { itemId: string }) {
  const { data, error, isLoading, isFetching, refetch } = useGetItemQuery(itemId, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="aspect-[4/3] rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        className="border"
        title="Couldn't open this item"
        description={getApiError(error).message}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  const { item } = data.data;
  const { owner } = item;

  const details = [
    { label: "Category", value: item.category?.name ?? "None" },
    { label: "Where it can be used", value: USAGE_LABELS[item.usageType] },
    {
      label: "How long",
      value:
        item.usageType === "CAMPUS_ONLY"
          ? "Return it the same day"
          : `Up to ${item.maxBorrowDays} ${item.maxBorrowDays === 1 ? "day" : "days"}`,
    },
    { label: "Added", value: format(new Date(item.createdAt), "dd MMM yyyy") },
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <ImageCarousel images={item.images} title={item.title} />

      <div className="space-y-6">
        <div className="space-y-2">
          {item.isMine && (
            <div className="flex flex-wrap gap-2">
              <Badge>Your item</Badge>
              {item.approvalStatus && <ListingStatusBadge status={item.approvalStatus} />}
              {item.isAvailable === false && <Badge variant="secondary">Unavailable</Badge>}
            </div>
          )}
          <h1 className="text-2xl font-bold break-words md:text-3xl">{item.title}</h1>
          <p className="text-xl font-semibold text-primary">{getFeeLabel(item)}</p>
        </div>

        {item.rejectionReason && (
          <div className="space-y-1 rounded-lg bg-destructive-soft p-4 text-sm text-destructive">
            <p className="font-semibold">This item was rejected</p>
            <p>{item.rejectionReason}</p>
          </div>
        )}

        <dl className="space-y-3 text-sm">
          {details.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 border-b pb-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2">
          <h2 className="font-semibold">Description</h2>
          <p className="text-sm break-words whitespace-pre-line text-muted-foreground">{item.description}</p>
        </div>

        {item.isMine ? (
          <Link href={`/my-listings/${item.itemId}/edit`} className={buttonVariants({ variant: "outline" })}>
            <Pencil /> Edit item
          </Link>
        ) : (
          owner && (
            <div className="flex items-center gap-3 rounded-xl border p-4">
              <Avatar>
                <AvatarImage src={owner.avatarUrl ?? undefined} alt="" />
                <AvatarFallback>{(owner.fullName ?? "M").charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <p className="font-medium">{owner.fullName ?? "Member"}</p>
                <p className="text-muted-foreground">
                  {[owner.affiliation === "EMPLOYEE" ? "Employee" : "Student", owner.department]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
