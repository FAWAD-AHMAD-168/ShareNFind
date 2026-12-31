import type { Metadata } from "next";

import { CategoryGrid } from "@/features/categories/client/category-grid";
import { WelcomeBanner } from "@/features/home/client/welcome-banner";
import { LatestItems } from "@/features/item-listings/client/latest-items";

export const metadata: Metadata = {
  title: "Home | ShareNFind",
  description: "Borrow and lend items with people at your university.",
};

export default function HomePage() {
  return (
    <div className="space-y-12">
      <WelcomeBanner />
      <CategoryGrid />
      <LatestItems />
    </div>
  );
}
