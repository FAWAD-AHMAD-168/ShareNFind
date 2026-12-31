import type { Metadata } from "next";

import { ItemFormSection } from "@/features/item-listings/server/item-form-section";

export const metadata: Metadata = {
  title: "Add an item | ShareNFind",
};

export default function NewItemPage() {
  return <ItemFormSection />;
}
