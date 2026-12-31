import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { ItemSummary } from "@/types/item-listings";

import { USAGE_LABELS, getFeeLabel } from "../constants";

export function ItemCard({ item }: { item: ItemSummary }) {
  return (
    <Link
      href={`/items/${item.itemId}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-brand"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.coverImageUrl && (
          <Image
            src={item.coverImageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {item.isMine && <Badge className="absolute top-3 left-3">Your item</Badge>}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs text-muted-foreground">{item.category?.name}</p>
        <h3 className="line-clamp-2 font-semibold">{item.title}</h3>
        <p className="font-medium text-primary">{getFeeLabel(item)}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <Badge variant="secondary">{USAGE_LABELS[item.usageType]}</Badge>
          <span className="truncate text-xs text-muted-foreground">{item.owner?.fullName}</span>
        </div>
      </div>
    </Link>
  );
}
