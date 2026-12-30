import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { VerificationDetails } from "../client/verification-details";

export function VerificationDetailsSection({ requestId }: { requestId: string }) {
  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/dashboard/verifications"
          className="flex w-fit items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to verifications
        </Link>
        <h1 className="text-2xl font-bold">Verification request</h1>
      </div>
      <VerificationDetails requestId={requestId} />
    </section>
  );
}
