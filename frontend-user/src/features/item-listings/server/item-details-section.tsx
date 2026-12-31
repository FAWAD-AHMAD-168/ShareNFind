import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ItemDetails } from "../client/item-details";

export function ItemDetailsSection({ itemId }: { itemId: string }) {
  return (
    <section className="space-y-6">
      <Link
        href="/items"
        className="flex w-fit items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" /> Browse items
      </Link>
      <ItemDetails itemId={itemId} />
    </section>
  );
}
