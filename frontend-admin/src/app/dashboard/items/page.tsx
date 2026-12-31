import type { Metadata } from "next";

import { LISTING_STATUSES } from "@/features/item-listings/constants";
import { ItemsSection } from "@/features/item-listings/server/items-section";

export const metadata: Metadata = {
  title: "Items | ShareNFind Admin",
};

type PageProps = {
  searchParams: Promise<{ status?: string; keyword?: string; page?: string }>;
};

export default async function ItemsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  // Fall back to safe values if someone edits the address
  const status = LISTING_STATUSES.find((value) => value === params.status) ?? "PENDING";
  const keyword = String(params.keyword ?? "").trim().slice(0, 50);
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  return <ItemsSection status={status} keyword={keyword} page={page} />;
}
