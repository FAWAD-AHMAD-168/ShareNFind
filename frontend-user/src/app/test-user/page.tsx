"use client";

import Link from "next/link";
import { format } from "date-fns";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LogoutButton } from "@/features/auth/client/logout-button";
import { AuthGuard } from "@/features/auth/guards/auth-guard";
import { getApiError } from "@/lib/get-api-error";
import { useGetMeQuery } from "@/store/api/auth/auth-api";

// One entry per row in the details list
const SKELETON_ROWS = ["w-28", "w-44", "w-20", "w-16", "w-10", "w-24", "w-20", "w-32", "w-48"];

function UserSkeleton() {
  return (
    <main className="mx-auto w-full max-w-lg p-6 md:p-10" aria-busy="true">
      <span className="sr-only" role="status">
        Loading your account
      </span>
      <Card aria-hidden="true">
        <CardHeader>
          <Skeleton className="h-6 w-36" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            {SKELETON_ROWS.map((width, index) => (
              <div key={index} className="flex justify-between gap-4 border-b pb-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className={`h-5 ${width}`} />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-24" />
        </CardContent>
      </Card>
    </main>
  );
}

function UserDetails() {
  const { data, error, isLoading } = useGetMeQuery();
  const user = data?.data.user;

  if (isLoading) return <UserSkeleton />;

  if (error || !user) {
    return (
      <EmptyState
        title="Couldn't load your account"
        description={getApiError(error).message}
        action={
          <Link href="/login" className={buttonVariants()}>
            Go to login
          </Link>
        }
      />
    );
  }

  const details = [
    { label: "User ID", value: user.userId },
    { label: "Email", value: user.email },
    { label: "Affiliation", value: user.affiliation },
    { label: "Role", value: user.role },
    { label: "Email verified", value: user.emailVerified ? "Yes" : "No" },
    { label: "Identity status", value: user.identityStatus },
    { label: "Account status", value: user.accountStatus },
    { label: "Full name", value: user.profile.fullName ?? "Not added yet" },
    { label: "Joined", value: format(new Date(user.createdAt), "EEEE, dd MMMM yyyy") },
  ];

  return (
    <main className="mx-auto w-full max-w-lg p-6 md:p-10">
      <Card>
        <CardHeader>
          <CardTitle>Logged in user</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="space-y-3 text-sm">
            {details.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 border-b pb-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <LogoutButton />
        </CardContent>
      </Card>
    </main>
  );
}

export default function TestUserPage() {
  return (
    <AuthGuard>
      <UserDetails />
    </AuthGuard>
  );
}
