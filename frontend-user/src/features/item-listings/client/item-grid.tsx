import { Skeleton } from "@/components/ui/skeleton";
import type { ItemSummary } from "@/types/item-listings";

import { ItemCard } from "./item-card";

const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";

export function ItemGrid({ items }: { items: ItemSummary[] }) {
  return (
    <ul className={GRID}>
      {items.map((item) => (
        <li key={item.itemId}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}

export function ItemGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={GRID} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-80 rounded-xl" />
      ))}
    </div>
  );
}
