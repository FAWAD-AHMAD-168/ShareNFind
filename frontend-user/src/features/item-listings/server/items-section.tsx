import type { ItemFilters } from "@/types/item-listings";

import { ItemsBrowser } from "../client/items-browser";

export function ItemsSection({ filters }: { filters: ItemFilters }) {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Browse items</h1>
        <p className="text-muted-foreground">Find what you need from people at your university.</p>
      </div>
      <ItemsBrowser filters={filters} />
    </section>
  );
}
