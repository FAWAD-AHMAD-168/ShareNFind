import type { Metadata } from "next";

import { RegisterSection } from "@/features/auth/server/register-section";

export const metadata: Metadata = {
  title: "Register | ShareNFind",
  description: "Create your ShareNFind account with your university email.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <RegisterSection />
      </div>
    </main>
  );
}
