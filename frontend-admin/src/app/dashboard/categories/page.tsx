import type { Metadata } from "next";

import { CategoriesSection } from "@/features/categories/server/categories-section";

export const metadata: Metadata = {
  title: "Categories | ShareNFind Admin",
};

export default function CategoriesPage() {
  return <CategoriesSection />;
}
