"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getApiError } from "@/lib/get-api-error";
import {
  useDeleteItemMutation,
  useSetItemAvailabilityMutation,
} from "@/store/api/item-listings/item-listings-api";
import type { MyItem } from "@/types/item-listings";

import { getFeeLabel } from "../constants";
import { ListingStatusBadge } from "./listing-status-badge";

export function MyListingRow({ item }: { item: MyItem }) {
  const router = useRouter();
  const { itemId, title, approvalStatus, isAvailable } = item;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [setAvailability, { isLoading: isChanging }] = useSetItemAvailabilityMutation();
  const [deleteItem, { isLoading: isDeleting }] = useDeleteItemMutation();

  async function handleAvailability(checked: boolean) {
    try {
      const response = await setAvailability({ itemId, isAvailable: checked }).unwrap();
      toast.success(response.message);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  }

  async function handleDelete() {
    try {
      const response = await deleteItem(itemId).unwrap();
      toast.success(response.message);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
    setIsDeleteOpen(false);
  }

  return (
    <li className="flex gap-4 rounded-xl border bg-card p-4">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted sm:size-28">
        {item.coverImageUrl && (
          <Image src={item.coverImageUrl} alt="" fill sizes="112px" className="object-cover" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <Link href={`/items/${itemId}`} className="line-clamp-2 font-semibold underline-offset-4 hover:underline">
              {title}
            </Link>
            <p className="text-sm text-muted-foreground">
              {item.category?.name} · {getFeeLabel(item)}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${title}`} />}
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => router.push(`/my-listings/${itemId}/edit`)}>
                <Pencil /> Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setIsDeleteOpen(true)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <ListingStatusBadge status={approvalStatus} />
          <span className="text-xs text-muted-foreground">
            Added {format(new Date(item.createdAt), "dd MMM yyyy")}
          </span>

          {/* Only approved items can appear in browse */}
          {approvalStatus === "APPROVED" && (
            <div className="flex items-center gap-2">
              <Switch
                id={`available-${itemId}`}
                checked={isAvailable}
                disabled={isChanging}
                onCheckedChange={handleAvailability}
              />
              <Label htmlFor={`available-${itemId}`}>Available</Label>
            </div>
          )}
        </div>

        {approvalStatus === "REJECTED" && (
          <p className="rounded-lg bg-destructive-soft p-3 text-sm text-destructive">
            {item.rejectionReason ?? "Please check your item."} Edit the item to send it for review again.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete this item?"
        description={`${title} will be removed from your listings and from browse. You can't undo this.`}
        confirmText="Delete"
        loadingText="Deleting..."
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </li>
  );
}
