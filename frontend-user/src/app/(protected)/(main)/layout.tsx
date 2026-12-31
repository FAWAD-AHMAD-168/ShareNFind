import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ApprovedGuard } from "@/features/auth/guards/approved-guard";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <ApprovedGuard>
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-6">{children}</main>
        <SiteFooter />
      </div>
    </ApprovedGuard>
  );
}
