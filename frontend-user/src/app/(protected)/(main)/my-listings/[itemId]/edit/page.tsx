import type { Metadata } from "next";

import { ItemFormSection } from "@/features/item-listings/server/item-form-section";

export const metadata: Metadata = {
  title: "Edit item | ShareNFind",
};

export default async function EditItemPage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;
  return <ItemFormSection itemId={itemId} />;
}
