import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

// Header for the signed-in area. Same bar, border and padding as the admin header.
export function UserHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <BrandLogo href="/dashboard" label="ShareNFind dashboard" />
        <Link href="/dashboard" className="text-xl font-bold text-primary">
          ShareNFind
        </Link>
      </div>
    </header>
  );
}
