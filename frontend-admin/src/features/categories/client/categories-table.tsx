"use client";

import { useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Plus, Search, Tags } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebounce } from "@/hooks/use-debounce";
import { getApiError } from "@/lib/get-api-error";
import { useGetCategoriesQuery } from "@/store/api/categories/categories-api";
import type { Category, CategoryStatusFilter } from "@/types/categories";

import { CategoryActions } from "./category-actions";
import { CategoryDialog } from "./category-dialog";

export function CategoriesTable() {
  const [status, setStatus] = useState<CategoryStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category>();

  const debouncedSearch = useDebounce(search.trim());
  const { data, error, isLoading, isFetching, refetch } = useGetCategoriesQuery({
    status,
    search: debouncedSearch,
  });

  const categories = data?.data.categories ?? [];
  const isFiltered = status !== "all" || debouncedSearch !== "";

  // Without a category, the dialog opens as "Add category"
  function openDialog(category?: Category) {
    setEditingCategory(category);
    setIsDialogOpen(true);
  }

  function renderContent() {
    if (isLoading) {
      return (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load categories"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (categories.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={Tags}
          title={isFiltered ? "No categories found" : "No categories yet"}
          description={isFiltered ? "Try a different name or status." : "Add your first category to organize items."}
        />
      );
    }

    return (
      <div className="overflow-hidden rounded-lg border">
        <Table className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.categoryId}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-md border bg-muted">
                      {category.imageUrl && (
                        <Image src={category.imageUrl} alt="" fill sizes="44px" className="object-cover" />
                      )}
                    </div>
                    <span className="font-medium">{category.name}</span>
                  </div>
                </TableCell>
                <TableCell>{category.itemCount}</TableCell>
                <TableCell>
                  <Badge variant={category.isActive ? "success" : "secondary"}>
                    {category.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <p>{format(new Date(category.updatedAt), "dd MMM yyyy")}</p>
                  {category.updatedBy && (
                    <p className="text-xs text-muted-foreground">
                      by {category.updatedBy.fullName ?? category.updatedBy.email}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <CategoryActions category={category} onEdit={() => openDialog(category)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Tabs value={status} onValueChange={(value) => setStatus(value as CategoryStatusFilter)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="inactive">Inactive</TabsTrigger>
          </TabsList>
        </Tabs>

        <InputGroup className="lg:ml-auto lg:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Search categories"
            placeholder="Search by name"
            maxLength={50}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>

        <Button onClick={() => openDialog()}>
          <Plus /> Add category
        </Button>
      </div>

      {renderContent()}

      <CategoryDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} category={editingCategory} />
    </div>
  );
}
