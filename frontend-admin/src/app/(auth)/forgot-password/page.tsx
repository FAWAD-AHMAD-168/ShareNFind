import type { Metadata } from "next";

import { ForgotPasswordSection } from "@/features/auth/server/forgot-password-section";

export const metadata: Metadata = {
  title: "Forgot password | ShareNFind",
  description: "Get a code to reset your ShareNFind password.",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-md">
        <ForgotPasswordSection />
      </div>
    </main>
  );
}
