"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { PackageCheck, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageNavigation } from "@/components/shared/page-navigation";
import { buttonVariants } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiError } from "@/lib/get-api-error";
import { useGetItemsQuery } from "@/store/api/item-listings/item-listings-api";
import type { GetItemsRequest } from "@/types/item-listings";

import { getFeeLabel } from "../constants";
import { ListingStatusBadge } from "./listing-status-badge";

export function ItemsTable({ status, keyword, page }: GetItemsRequest) {
  const router = useRouter();
  const [search, setSearch] = useState(keyword);
  const { currentData, error, isFetching, refetch } = useGetItemsQuery(
    { status, keyword, page },
    { refetchOnMountOrArgChange: true },
  );
  const items = currentData?.data.items ?? [];

  // The tab, search and page live in the address, so the back button returns to the same place
  function goTo(changes: { status?: string; keyword?: string; page?: number }) {
    const next = { status, keyword, page: 1, ...changes };
    const params = new URLSearchParams({ status: next.status, page: String(next.page) });
    if (next.keyword) params.set("keyword", next.keyword);
    router.push(`/dashboard/items?${params}`);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    goTo({ keyword: search.trim() });
  }

  function renderContent() {
    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load items"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (!currentData) {
      return (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={PackageCheck}
          title={keyword ? "No items found" : status === "PENDING" ? "No items to review" : "No items here"}
          description={
            keyword
              ? "Try a different title or tab."
              : status === "PENDING"
                ? "New items will show up here."
                : "Items with this status will show up here."
          }
        />
      );
    }

    return (
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Added</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.itemId}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-md border bg-muted">
                      {item.coverImageUrl && (
                        <Image src={item.coverImageUrl} alt="" fill sizes="44px" className="object-cover" />
                      )}
                    </div>
                    <div>
                      <p className="max-w-60 truncate font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.category?.name}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p>{item.owner?.fullName ?? "Deleted user"}</p>
                  <p className="text-xs text-muted-foreground">{item.owner?.email}</p>
                </TableCell>
                <TableCell>{getFeeLabel(item)}</TableCell>
                <TableCell>{format(new Date(item.createdAt), "dd MMM yyyy")}</TableCell>
                <TableCell>
                  <ListingStatusBadge status={item.approvalStatus} />
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/dashboard/items/${item.itemId}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    {item.approvalStatus === "PENDING" ? "Review" : "View"}
                  </Link>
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
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={status} onValueChange={(value) => goTo({ status: String(value) })}>
          <TabsList>
            <TabsTrigger value="PENDING">Pending</TabsTrigger>
            <TabsTrigger value="APPROVED">Approved</TabsTrigger>
            <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
            <TabsTrigger value="ALL">All</TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSearch} role="search" className="lg:w-72">
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search items"
              placeholder="Search by title, then press Enter"
              maxLength={50}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputGroup>
        </form>
      </div>

      {renderContent()}

      <PageNavigation
        page={page}
        totalPages={currentData?.data.pagination.totalPages ?? 1}
        onPageChange={(nextPage) => goTo({ page: nextPage })}
      />
    </div>
  );
}
