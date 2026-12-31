import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ItemDetails } from "../client/item-details";

export function ItemDetailsSection({ itemId }: { itemId: string }) {
  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/dashboard/items"
          className="flex w-fit items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" /> Back to items
        </Link>
        <h1 className="text-2xl font-bold">Item details</h1>
      </div>
      <ItemDetails itemId={itemId} />
    </section>
  );
}
