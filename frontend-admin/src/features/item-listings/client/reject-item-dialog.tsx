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
import { useRejectItemMutation } from "@/store/api/item-listings/item-listings-api";

import { rejectItemSchema, type RejectItemValues } from "../schemas";

export function RejectItemDialog({ itemId }: { itemId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rejectItem, { isLoading }] = useRejectItemMutation();

  const { control, handleSubmit, setError, reset } = useForm<RejectItemValues>({
    resolver: zodResolver(rejectItemSchema),
    defaultValues: { reason: "" },
  });

  function handleOpenChange(open: boolean) {
    if (isLoading) return; // keep it open while the request is running
    setIsOpen(open);
    if (!open) reset();
  }

  async function onSubmit(values: RejectItemValues) {
    try {
      const response = await rejectItem({ itemId, reason: values.reason }).unwrap();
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
            <DialogTitle>Reject this item?</DialogTitle>
            <DialogDescription>
              The owner will see your reason and get it by email, so they can fix the item and send it again.
            </DialogDescription>
          </DialogHeader>

          <FormTextarea
            control={control}
            name="reason"
            label="Reason"
            placeholder="e.g. The photos don't show the item clearly."
          />

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isLoading} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" isLoading={isLoading}>
              {isLoading ? "Rejecting..." : "Reject item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
