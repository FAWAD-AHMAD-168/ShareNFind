
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";
import { BrandLogo } from "@/components/brand-logo";

const navigation = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Verifications", href: "/verifications" },
  { name: "Users", href: "/users" },
  { name: "Listings", href: "/listings" },
];

export function AdminHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <BrandLogo href="/dashboard" label="ShareNFind admin dashboard" />
        <div>
          <Link href="/dashboard" className="text-xl font-bold text-primary">
            ShareNFind
          </Link>
          <p className="text-xs text-muted-foreground">
            Administration Portal
          </p>
        </div>
      </div>

      <nav className="flex flex-wrap items-center gap-4">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-sm font-medium text-foreground hover:text-primary"
          >
            {item.name}
          </Link>
        ))}

        <LogoutButton />
      </nav>
    </header>
  );
}
