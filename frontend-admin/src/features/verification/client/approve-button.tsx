"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/get-api-error";
import { useApproveVerificationMutation } from "@/store/api/verification/verification-api";

type ApproveButtonProps = {
  requestId: string;
  memberName: string;
};

export function ApproveButton({ requestId, memberName }: ApproveButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [approveVerification, { isLoading }] = useApproveVerificationMutation();

  async function handleApprove() {
    try {
      const response = await approveVerification(requestId).unwrap();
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
        title="Approve this member?"
        description={`${memberName} will be able to use all of ShareNFind. Check that their details match the ID card first.`}
        confirmText="Approve"
        loadingText="Approving..."
        isLoading={isLoading}
        onConfirm={handleApprove}
      />
    </>
  );
}
