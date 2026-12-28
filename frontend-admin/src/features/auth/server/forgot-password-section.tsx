import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";

import { ForgotPasswordForm } from "../client/forgot-password-form";

export function ForgotPasswordSection() {
  return (
    <Card className="p-0">
      <CardContent className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Forgot your password?</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your university email and we&apos;ll send you a code to reset it
          </p>
        </div>

        <ForgotPasswordForm />

        <FieldDescription className="text-center">
          Remember your password? <Link href="/login">Login</Link>
        </FieldDescription>
      </CardContent>
    </Card>
  );
}
