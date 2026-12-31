import type { Metadata } from "next";

import { parseFilters, type SearchParams } from "@/features/item-listings/filters";
import { ItemsSection } from "@/features/item-listings/server/items-section";

export const metadata: Metadata = {
  title: "Browse items | ShareNFind",
};

export default async function ItemsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <ItemsSection filters={parseFilters(await searchParams)} />;
}
