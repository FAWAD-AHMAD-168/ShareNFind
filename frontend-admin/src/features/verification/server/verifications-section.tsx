import type { VerificationStatusFilter } from "@/types/verification";

import { VerificationsTable } from "../client/verifications-table";

type VerificationsSectionProps = {
  status: VerificationStatusFilter;
  page: number;
};

export function VerificationsSection({ status, page }: VerificationsSectionProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Verifications</h1>
        <p className="text-sm text-muted-foreground">Review members&apos; details and university ID cards.</p>
      </div>
      <VerificationsTable status={status} page={page} />
    </section>
  );
}
