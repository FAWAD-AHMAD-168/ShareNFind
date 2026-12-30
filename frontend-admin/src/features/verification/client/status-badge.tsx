import { Badge } from "@/components/ui/badge";
import type { VerificationStatus } from "@/types/verification";

const STATUS = {
  PENDING: { label: "Pending", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
} as const;

export function StatusBadge({ status }: { status: VerificationStatus }) {
  const { label, variant } = STATUS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
