import type { Metadata } from "next";

import { ItemDetailsSection } from "@/features/item-listings/server/item-details-section";

export const metadata: Metadata = {
  title: "Item details | ShareNFind Admin",
};

export default async function ItemPage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;
  return <ItemDetailsSection itemId={itemId} />;
}
