import { Card, CardContent } from "@/components/ui/card";
import { LogoutButton } from "@/features/auth/client/logout-button";

import { VerificationPanel } from "../client/verification-panel";

export function VerificationSection() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Verify your identity</h1>
          <p className="text-sm text-muted-foreground">
            We check every member&apos;s university ID to keep ShareNFind safe.
          </p>
        </div>
        <LogoutButton />
      </div>

      <Card className="p-0">
        <CardContent className="p-6 md:p-8">
          <VerificationPanel />
        </CardContent>
      </Card>
    </div>
  );
}
