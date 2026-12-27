"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Inbox, PackageOpen } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

// Fake request. Replace this with your real API call later.
const wait = () => new Promise((resolve) => setTimeout(resolve, 1500));

export default function TestSharedPage() {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    await wait();
    setIsDeleting(false);
    setIsDeleteOpen(false);
    toast.success("Listing deleted");
  }

  function handleLogout() {
    setIsLogoutOpen(false);
    toast.success("Logged out");
  }

  async function handleRetry() {
    setIsRetrying(true);
    await wait();
    setIsRetrying(false);
    toast.error("Still couldn't load the listings");
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl space-y-10 p-10">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Confirm dialog</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="destructive" onClick={() => setIsDeleteOpen(true)}>
            Delete listing
          </Button>
          <Button variant="outline" onClick={() => setIsLogoutOpen(true)}>
            Log out
          </Button>
        </div>

        <ConfirmDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          title="Delete this listing?"
          description="Electric drill will be permanently deleted. You can't undo this."
          confirmText="Delete"
          loadingText="Deleting..."
          variant="destructive"
          isLoading={isDeleting}
          onConfirm={handleDelete}
        />

        <ConfirmDialog
          open={isLogoutOpen}
          onOpenChange={setIsLogoutOpen}
          title="Log out?"
          description="You'll need to log in again to manage your listings."
          confirmText="Log out"
          onConfirm={handleLogout}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Error state</h2>
        <ErrorState
          className="border"
          title="Couldn't load listings"
          description="Check your internet connection and try again."
          onRetry={handleRetry}
          isRetrying={isRetrying}
        />
        <ErrorState className="border" />
      </section>

      {/* 2 EMPTY STATES - Updated for final EmptyState */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Empty state</h2>

        {/* 1. No Listings Yet - With Button */}
        <EmptyState
          className="border"
          icon={PackageOpen}
          title="No listings yet"
          description="You haven't shared anything yet. Post your first item and help your community."
          action={
            <Button onClick={() => toast.success("Go to Post Item page")}>
              Post an item
            </Button>
          }
        />

        {/* 2. No Borrow Requests - No Button */}
        <EmptyState
          className="border"
          icon={Inbox}
          title="No borrow requests"
          description="No one has requested your items yet. When someone sends a request, it will show up here."
        />

        <EmptyState title="No notifications" description="You'll see updates here." icon={Bell} />
      </section>
    </main>
  );
}