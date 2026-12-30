import type { Metadata } from "next";

import { VerificationsSection } from "@/features/verification/server/verifications-section";
import type { VerificationStatusFilter } from "@/types/verification";

export const metadata: Metadata = {
  title: "Verifications | ShareNFind Admin",
};

const STATUSES: VerificationStatusFilter[] = ["PENDING", "APPROVED", "REJECTED", "ALL"];

type PageProps = {
  searchParams: Promise<{ status?: string; page?: string }>;
};

export default async function VerificationsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  // Fall back to safe values if someone edits the address
  const status = STATUSES.find((value) => value === params.status) ?? "PENDING";
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  return <VerificationsSection status={status} page={page} />;
}
