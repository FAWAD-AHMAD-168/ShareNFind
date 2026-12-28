import type { Metadata } from "next";

import { LoginSection } from "@/features/auth/server/login-section";

export const metadata: Metadata = {
  title: "Login | ShareNFind Admin",
  description: "Log in to the ShareNFind admin panel.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginSection />
      </div>
    </main>
  );
}
