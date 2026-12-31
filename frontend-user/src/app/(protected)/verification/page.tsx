import type { Metadata } from "next";

import { VerificationSection } from "@/features/verification/server/verification-section";

export const metadata: Metadata = {
  title: "Verify your identity | ShareNFind",
  description: "Submit your details and university ID card for verification.",
};

export default function VerificationPage() {
  return (
    <main className="min-h-svh bg-muted p-6 md:p-10">
      <div className="mx-auto w-full max-w-2xl">
        <VerificationSection />
      </div>
    </main>
  );
}
