import { CategoriesTable } from "../client/categories-table";

export function CategoriesSection() {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Categories</h1>
        <p className="text-sm text-muted-foreground">Manage the categories members use for their items.</p>
      </div>
      <CategoriesTable />
    </section>
  );
}
