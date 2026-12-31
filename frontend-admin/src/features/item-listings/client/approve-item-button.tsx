"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/get-api-error";
import { useApproveItemMutation } from "@/store/api/item-listings/item-listings-api";

type ApproveItemButtonProps = {
  itemId: string;
  title: string;
};

export function ApproveItemButton({ itemId, title }: ApproveItemButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [approveItem, { isLoading }] = useApproveItemMutation();

  async function handleApprove() {
    try {
      const response = await approveItem(itemId).unwrap();
      toast.success(response.message);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
    setIsOpen(false);
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Approve</Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Approve this item?"
        description={`${title} will be visible to all approved members.`}
        confirmText="Approve"
        loadingText="Approving..."
        isLoading={isLoading}
        onConfirm={handleApprove}
      />
    </>
  );
}
