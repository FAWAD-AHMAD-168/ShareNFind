
import { AdminHeader } from "@/components/admin-header";
import { Button } from "@/components/ui/button";

const listings = [
  {
    id: 1,
    title: "Scientific Calculator",
    category: "Electronics",
    owner: "student1@uog.edu.pk",
    type: "Borrow",
    status: "Active",
  },
  {
    id: 2,
    title: "Programming Fundamentals Book",
    category: "Books",
    owner: "student2@uog.edu.pk",
    type: "Free",
    status: "Active",
  },
  {
    id: 3,
    title: "Study Desk",
    category: "Furniture",
    owner: "employee@uog.edu.pk",
    type: "Borrow",
    status: "Pending",
  },
];

export default function ListingsPage() {
  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />

      <div className="mx-auto max-w-7xl space-y-6 p-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Listing Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review and manage items shared by university members.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="border-b border-border p-5">
            <h3 className="font-semibold">All Listings</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {listings.length} sample listings
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Item</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Owner</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {listings.map((listing) => (
                  <tr key={listing.id} className="border-t border-border">
                    <td className="p-4 font-medium">{listing.title}</td>
                    <td className="p-4">{listing.category}</td>
                    <td className="p-4">{listing.owner}</td>
                    <td className="p-4">{listing.type}</td>
                    <td className="p-4">{listing.status}</td>
                    <td className="p-4">
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
