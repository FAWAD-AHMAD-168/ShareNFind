import { Card, CardContent } from "@/components/ui/card";

import { EditItem } from "../client/edit-item";
import { ItemForm } from "../client/item-form";

// Pass an itemId to edit that item. Without it, the form adds a new one.
export function ItemFormSection({ itemId }: { itemId?: string }) {
  return (
    <section className="mx-auto w-full max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{itemId ? "Edit item" : "Add an item"}</h1>
        <p className="text-muted-foreground">
          {itemId
            ? "Update the details of your item."
            : "An admin checks every new item before other members can see it."}
        </p>
      </div>
      <Card className="p-0">
        <CardContent className="p-6 md:p-8">{itemId ? <EditItem itemId={itemId} /> : <ItemForm />}</CardContent>
      </Card>
    </section>
  );
}
