"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormTextarea } from "@/components/shared/form-textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getApiError } from "@/lib/get-api-error";
import { setFormErrors } from "@/lib/set-form-error";
import { useRejectVerificationMutation } from "@/store/api/verification/verification-api";

import { rejectSchema, type RejectValues } from "../schemas";

export function RejectDialog({ requestId }: { requestId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rejectVerification, { isLoading }] = useRejectVerificationMutation();

  const { control, handleSubmit, setError, reset } = useForm<RejectValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
  });

  function handleOpenChange(open: boolean) {
    if (isLoading) return; // keep it open while the request is running
    setIsOpen(open);
    if (!open) reset();
  }

  async function onSubmit(values: RejectValues) {
    try {
      const response = await rejectVerification({ requestId, reason: values.reason }).unwrap();
      toast.success(response.message);
      setIsOpen(false);
    } catch (error) {
      const { message, errors } = getApiError(error);
      if (!setFormErrors(errors, values, setError)) toast.error(message);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="destructive" />}>Reject</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Reject this request?</DialogTitle>
            <DialogDescription>
              The member will see your reason and get it by email, so they can fix the problem and try again.
            </DialogDescription>
          </DialogHeader>

          <FormTextarea
            control={control}
            name="reason"
            label="Reason"
            placeholder="e.g. The photo is blurry. Please upload a clearer one."
          />

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isLoading} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" isLoading={isLoading}>
              {isLoading ? "Rejecting..." : "Reject request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
