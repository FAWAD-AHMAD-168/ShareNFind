"use client";

import { useState } from "react";
import { Eye, EyeOff, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
import { getApiError } from "@/lib/get-api-error";
import { useDeleteCategoryMutation, useSetCategoryStatusMutation } from "@/store/api/categories/categories-api";
import type { Category } from "@/types/categories";

type CategoryActionsProps = {
  category: Category;
  onEdit: () => void;
};

export function CategoryActions({ category, onEdit }: CategoryActionsProps) {
  const { categoryId, name, isActive, itemCount } = category;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [setCategoryStatus, { isLoading: isChangingStatus }] = useSetCategoryStatusMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  async function handleStatusChange() {
    try {
      const response = await setCategoryStatus({ categoryId, isActive: !isActive }).unwrap();
      toast.success(response.message);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
  }

  async function handleDelete() {
    try {
      const response = await deleteCategory(categoryId).unwrap();
      toast.success(response.message);
    } catch (error) {
      toast.error(getApiError(error).message);
    }
    setIsDeleteOpen(false);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" isLoading={isChangingStatus} aria-label={`Actions for ${name}`} />
          }
        >
          {!isChangingStatus && <MoreHorizontal />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={onEdit}>
            <Pencil /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleStatusChange}>
            {isActive ? <EyeOff /> : <Eye />}
            {isActive ? "Deactivate" : "Activate"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {/* The backend doesn't allow deleting a category that has items */}
          <DropdownMenuItem variant="destructive" disabled={itemCount > 0} onClick={() => setIsDeleteOpen(true)}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete this category?"
        description={`${name} and its image will be permanently deleted. You can't undo this.`}
        confirmText="Delete"
        loadingText="Deleting..."
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
