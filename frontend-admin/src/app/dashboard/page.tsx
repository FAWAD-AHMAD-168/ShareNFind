
"use client";

import { AdminHeader } from "@/components/admin-header";
import { Button } from "@/components/ui/button";

// value: a real number from the backend, or null when no backend endpoint exists yet.
// Never put a made-up number here: a missing statistic shows "Coming in Module 2" instead.
// None of these is available on the current backend (only /api/auth exists), so all are null for now.
const stats: { title: string; value: number | null; description: string }[] = [
  {
    title: "Total Users",
    value: null, // no user-listing or statistics endpoint yet
    description: "Registered members",
  },
  {
    title: "Pending Verifications",
    value: null, // GET /api/admin/verifications?status=PENDING arrives with Module 2
    description: "Awaiting review",
  },
  {
    title: "Active Listings",
    value: null, // listings backend not built yet
    description: "Items shared",
  },
  {
    title: "Pending Reports",
    value: null, // reports backend not built yet
    description: "Require attention",
  },
];

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-background">
      <AdminHeader />

      <div className="mx-auto max-w-7xl space-y-8 p-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome to the ShareNFind administration dashboard.
          </p>
        </div>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl border border-border bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>

              {stat.value !== null ? (
                <p className="mt-3 text-3xl font-bold text-primary">
                  {stat.value}
                </p>
              ) : (
                // Same height as the number (h-9), so the cards keep their size
                <p className="mt-3 flex h-9 items-center">
                  <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                    Coming in Module 2
                  </span>
                </p>
              )}

              <p className="mt-2 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground">
            Quick Actions
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Common administration tasks will be available here.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={() => {
                window.location.href = "/verifications";
              }}
            >
              Review Verifications
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                window.location.href = "/users";
              }}
            >
              Manage Users
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                window.location.href = "/listings";
              }}
            >
              Manage Listings
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
