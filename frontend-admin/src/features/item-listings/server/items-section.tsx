import type { GetItemsRequest } from "@/types/item-listings";

import { ItemsTable } from "../client/items-table";

export function ItemsSection({ status, keyword, page }: GetItemsRequest) {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Items</h1>
        <p className="text-sm text-muted-foreground">Review items before members can see them.</p>
      </div>
      {/* The key refills the search box when the address changes */}
      <ItemsTable key={keyword} status={status} keyword={keyword} page={page} />
    </section>
  );
}
