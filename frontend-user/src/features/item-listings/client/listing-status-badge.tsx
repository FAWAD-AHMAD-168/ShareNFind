import { Badge } from "@/components/ui/badge";
import type { ListingStatus } from "@/types/item-listings";

const STATUS = {
  PENDING: { label: "In review", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
} as const;

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const { label, variant } = STATUS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
