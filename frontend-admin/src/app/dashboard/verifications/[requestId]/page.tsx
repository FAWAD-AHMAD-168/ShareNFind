import type { Metadata } from "next";

import { VerificationDetailsSection } from "@/features/verification/server/verification-details-section";

export const metadata: Metadata = {
  title: "Verification request | ShareNFind Admin",
};

type PageProps = {
  params: Promise<{ requestId: string }>;
};

export default async function VerificationRequestPage({ params }: PageProps) {
  const { requestId } = await params;
  return <VerificationDetailsSection requestId={requestId} />;
}
