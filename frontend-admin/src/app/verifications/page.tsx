
import { AdminHeader } from "@/components/admin-header";
import { Button } from "@/components/ui/button";

const requests = [
  {
    id: 1,
    name: "Example Student",
    email: "student@uog.edu.pk",
    affiliation: "Student",
    status: "Pending",
  },
  {
    id: 2,
    name: "Example Employee",
    email: "employee@uog.edu.pk",
    affiliation: "Employee",
    status: "Pending",
  },
];

export default function VerificationsPage() {
  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />

      <div className="mx-auto max-w-7xl space-y-6 p-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            University ID Verifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review university identity verification requests.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="border-b border-border p-5">
            <h3 className="font-semibold">Verification Requests</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {requests.length} sample requests
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Affiliation</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id} className="border-t border-border">
                    <td className="p-4 font-medium">{request.name}</td>
                    <td className="p-4">{request.email}</td>
                    <td className="p-4">{request.affiliation}</td>
                    <td className="p-4">
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                        {request.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button size="sm">Review</Button>
                        <Button size="sm" variant="outline">
                          View ID
                        </Button>
                      </div>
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
