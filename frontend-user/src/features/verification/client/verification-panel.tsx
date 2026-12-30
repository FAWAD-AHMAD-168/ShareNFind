"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Clock } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { HOME_ROUTE } from "@/lib/routes";
import { useGetMyVerificationQuery } from "@/store/api/verification/verification-api";
import { useAppSelector } from "@/store/hooks";

import { DocumentForm } from "./document-form";
import { ProfileForm } from "./profile-form";

export function VerificationPanel() {
  const user = useAppSelector((state) => state.auth.user);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetMyVerificationQuery(undefined, {
    refetchOnMountOrArgChange: true, // the admin may have reviewed it since the last visit
  });

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (error || !data || !user) {
    return (
      <ErrorState
        title="Couldn't load your verification"
        description={getApiError(error).message}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  const { identityStatus, missingProfileFields, latestRequest } = data.data;

  if (identityStatus === "PENDING") {
    return (
      <EmptyState
        icon={Clock}
        title="Your verification is being reviewed"
        description="An admin will check your details and ID card. We'll email you the result."
        action={
          <Button variant="default" isLoading={isFetching} onClick={refetch}>
            {isFetching ? "Checking..." : "Check status"}
          </Button>
        }
      />
    );
  }

  if (identityStatus === "APPROVED") {
    return (
      <EmptyState
        icon={BadgeCheck}
        title="You're verified"
        description="Your account is approved. You can now use all of ShareNFind."
        action={
          <Link href={HOME_ROUTE} className={buttonVariants()}>
            Continue
          </Link>
        }
      />
    );
  }

  const isProfileStep = isEditingProfile || missingProfileFields.length > 0;

  return (
    <div className="space-y-6">
      {identityStatus === "REJECTED" && (
        <div role="alert" className="space-y-1 rounded-lg bg-destructive-soft p-4 text-sm text-destructive">
          <p className="font-semibold">Your verification was rejected</p>
          <p>{latestRequest?.rejectionReason ?? "Please check your details and try again."}</p>
        </div>
      )}

      <div>
        <p className="text-sm text-muted-foreground">Step {isProfileStep ? 1 : 2} of 2</p>
        <h2 className="text-lg font-semibold">{isProfileStep ? "Your details" : "Your university ID card"}</h2>
      </div>

      {isProfileStep ? (
        <ProfileForm user={user} onSaved={() => setIsEditingProfile(false)} />
      ) : (
        <DocumentForm onEditProfile={() => setIsEditingProfile(true)} />
      )}
    </div>
  );
}
