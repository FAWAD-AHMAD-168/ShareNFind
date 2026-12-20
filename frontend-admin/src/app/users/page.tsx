
import { AdminHeader } from "@/components/admin-header";
import { Button } from "@/components/ui/button";

const users = [
  {
    id: 1,
    email: "student1@uog.edu.pk",
    affiliation: "Student",
    identityStatus: "Approved",
    accountStatus: "Active",
  },
  {
    id: 2,
    email: "student2@uog.edu.pk",
    affiliation: "Student",
    identityStatus: "Pending",
    accountStatus: "Active",
  },
  {
    id: 3,
    email: "employee@uog.edu.pk",
    affiliation: "Employee",
    identityStatus: "Rejected",
    accountStatus: "Suspended",
  },
];

export default function UsersPage() {
  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />

      <div className="mx-auto max-w-7xl space-y-6 p-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            User Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View registered members and manage their account statuses.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="border-b border-border p-5">
            <h3 className="font-semibold">Registered Users</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {users.length} sample users
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Affiliation</th>
                  <th className="p-4 font-medium">Identity</th>
                  <th className="p-4 font-medium">Account</th>
                  <th className="p-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-border">
                    <td className="p-4 font-medium">{user.email}</td>
                    <td className="p-4">{user.affiliation}</td>
                    <td className="p-4">{user.identityStatus}</td>
                    <td className="p-4">{user.accountStatus}</td>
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
