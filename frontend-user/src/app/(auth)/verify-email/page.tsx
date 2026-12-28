import type { Metadata } from "next";

import { VerifyEmailSection } from "@/features/auth/server/verify-email-section";

export const metadata: Metadata = {
  title: "Verify email | ShareNFind",
  description: "Verify your university email to finish creating your ShareNFind account.",
};

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-md">
        {" "}
        <VerifyEmailSection />
      </div>
    </main>
  );
}
