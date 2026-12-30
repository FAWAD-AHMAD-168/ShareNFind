"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Category } from "@/types/categories";

import { CategoryForm } from "./category-form";

type CategoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category;
};

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>
            {category
              ? "Change the name, the image, or both."
              : "Members will choose from these when they add an item."}
          </DialogDescription>
        </DialogHeader>
        <CategoryForm key={category?.categoryId ?? "new"} category={category} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
