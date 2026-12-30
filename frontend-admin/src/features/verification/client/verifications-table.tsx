"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { BadgeCheck } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiError } from "@/lib/get-api-error";
import { useGetVerificationsQuery } from "@/store/api/verification/verification-api";
import type { VerificationStatusFilter } from "@/types/verification";

import { StatusBadge } from "./status-badge";

type VerificationsTableProps = {
  status: VerificationStatusFilter;
  page: number;
};

export function VerificationsTable({ status, page }: VerificationsTableProps) {
  const router = useRouter();
  const { currentData, error, isFetching, refetch } = useGetVerificationsQuery(
    { status, page },
    { refetchOnMountOrArgChange: true },
  );

  const items = currentData?.data.items ?? [];
  const totalPages = currentData?.data.pagination.totalPages ?? 1;

  // The tab and page live in the address, so the back button returns to the same place
  function goTo(nextStatus: string, nextPage = 1) {
    router.push(`/dashboard/verifications?status=${nextStatus}&page=${nextPage}`);
  }

  function renderContent() {
    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load verification requests"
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
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={BadgeCheck}
          title={status === "PENDING" ? "No requests to review" : "No requests here"}
          description={
            status === "PENDING"
              ? "New verification requests will show up here."
              : "Requests with this status will show up here."
          }
        />
      );
    }

    return (
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Affiliation</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map(({ requestId, user, submittedAt, status: requestStatus }) => (
              <TableRow key={requestId}>
                <TableCell>
                  <p className="font-medium">{user?.profile.fullName ?? "Deleted user"}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </TableCell>
                <TableCell>{user?.affiliation === "EMPLOYEE" ? "Employee" : "Student"}</TableCell>
                <TableCell>{user?.profile.department}</TableCell>
                <TableCell className="whitespace-nowrap ">
                  <p>{format(new Date(submittedAt), "dd MMM yyyy")}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(submittedAt), "hh:mm:ss a")}</p>
                </TableCell>
                <TableCell>
                  <StatusBadge status={requestStatus} />
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/dashboard/verifications/${requestId}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    {requestStatus === "PENDING" ? "Review" : "View"}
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
      <Tabs value={status} onValueChange={(value) => goTo(String(value))}>
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
          <TabsTrigger value="ALL">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {renderContent()}

      {(page > 1 || totalPages > 1) && (
        <div className="flex items-center justify-end gap-3">
          <p className="text-sm text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </p>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => goTo(status, page - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => goTo(status, page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
