import type { Metadata } from "next";

import { ResetPasswordSection } from "@/features/auth/server/reset-password-section";

export const metadata: Metadata = {
  title: "Reset password | ShareNFind",
  description: "Choose a new password for your ShareNFind account.",
};

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-md">
        <ResetPasswordSection />
      </div>
    </main>
  );
}
