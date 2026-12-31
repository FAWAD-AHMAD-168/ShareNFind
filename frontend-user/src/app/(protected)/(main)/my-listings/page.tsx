import type { Metadata } from "next";

import { LISTING_STATUSES } from "@/features/item-listings/constants";
import { toPage, type SearchParams } from "@/features/item-listings/filters";
import { MyListingsSection } from "@/features/item-listings/server/my-listings-section";

export const metadata: Metadata = {
  title: "My listings | ShareNFind",
};

export default async function MyListingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const status = LISTING_STATUSES.find((value) => value === params.status) ?? "ALL";

  return <MyListingsSection status={status} page={toPage(params.page)} />;
}
