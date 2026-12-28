import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";

import { ResetPasswordForm } from "../client/reset-password-form";

export function ResetPasswordSection() {
  return (
    <Card className="p-0">
      <CardContent className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Reset your password</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter the 6-digit code from your email and choose a new password
          </p>
        </div>

        <ResetPasswordForm />

        <FieldDescription className="text-center">
          Remember your password? <Link href="/login">Login</Link>
        </FieldDescription>
      </CardContent>
    </Card>
  );
}
