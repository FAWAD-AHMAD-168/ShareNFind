import Image from "next/image";
import Link from "next/link";
import logo from "../../public/sharenfind-logo.jpg";

// The ShareNFind logo, linking to this app's main page.
// The logo is imported as a file, so Next.js reads its real size (1254 × 1254, square).
// Only the height is set below and the width follows automatically, so it never stretches or crops.
// Keep this file identical in frontend-user and frontend-admin so both apps look the same.
export function BrandLogo({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Image
        src={logo}
        alt="ShareNFind logo"
        sizes="64px"
        loading="eager"
        className="h-14 w-auto sm:h-16"
      />
    </Link>
  );
}
