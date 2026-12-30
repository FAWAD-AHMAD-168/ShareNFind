"use client";

import Image from "next/image";
import { format } from "date-fns";

import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { useGetVerificationQuery } from "@/store/api/verification/verification-api";

import { ApproveButton } from "./approve-button";
import { RejectDialog } from "./reject-dialog";
import { StatusBadge } from "./status-badge";

const formatDate = (date: string) => format(new Date(date), "dd MMM yyyy, h:mm a");

function DocumentImage({ url, label }: { url: string; label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="relative block aspect-8/5 overflow-hidden rounded-lg border bg-muted"
      >
        <Image src={url} alt={`${label}, opens full size`} fill unoptimized className="object-contain" />
      </a>
    </div>
  );
}

export function VerificationDetails({ requestId }: { requestId: string }) {
  const { data, error, isLoading, isFetching, refetch } = useGetVerificationQuery(requestId, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        className="border"
        title="Couldn't load this request"
        description={getApiError(error).message}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  const { verification } = data.data;
  const { user, status, reviewedBy, reviewedAt, rejectionReason } = verification;
  const profile = user?.profile;
  const isStudent = user?.affiliation === "STUDENT";

  const details = [
    { label: "Full name", value: profile?.fullName },
    { label: "Email", value: user?.email },
    { label: "Affiliation", value: isStudent ? "Student" : "Employee" },
    { label: isStudent ? "Registration number" : "Employee number", value: profile?.universityIdNumber },
    { label: "Department", value: profile?.department },
    ...(isStudent
      ? [
          { label: "Program", value: profile?.program },
          { label: "Semester", value: profile?.semester },
        ]
      : [{ label: "Designation", value: profile?.designation }]),
    { label: "Phone", value: profile?.phone },
    { label: "Submitted", value: formatDate(verification.submittedAt) },
    ...(reviewedAt
      ? [
          { label: "Reviewed", value: formatDate(reviewedAt) },
          { label: "Reviewed by", value: reviewedBy?.fullName ?? reviewedBy?.email },
        ]
      : []),
    ...(rejectionReason ? [{ label: "Rejection reason", value: rejectionReason }] : []),
  ];

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Member details</CardTitle>
            <StatusBadge status={status} />
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              {details.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium wrap-break-word">{value ?? "Not added"}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>University ID card</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {verification.documentFrontUrl && <DocumentImage url={verification.documentFrontUrl} label="Front" />}
            {verification.documentBackUrl ? (
              <DocumentImage url={verification.documentBackUrl} label="Back" />
            ) : (
              <p className="text-sm text-muted-foreground">The member didn&apos;t upload the back.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {status === "PENDING" && (
        <div className="flex justify-end gap-3">
          <RejectDialog requestId={requestId} />
          <ApproveButton requestId={requestId} memberName={profile?.fullName ?? "This member"} />
        </div>
      )}
    </div>
  );
}
