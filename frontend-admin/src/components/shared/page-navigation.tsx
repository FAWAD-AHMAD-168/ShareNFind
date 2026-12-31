import { Button } from "@/components/ui/button";

type PageNavigationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function PageNavigation({ page, totalPages, onPageChange }: PageNavigationProps) {
  if (page <= 1 && totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-3">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <p className="text-sm text-muted-foreground">
        Page {page} of {Math.max(totalPages, 1)}
      </p>
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
