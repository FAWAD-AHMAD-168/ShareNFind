import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";

import { VerifyEmailForm } from "../client/verify-email-form";

export function VerifyEmailSection() {
  return (
    <Card className="p-0">
      <CardContent className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Verify your email</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter the 6-digit code we sent to your university email
          </p>
        </div>

        <VerifyEmailForm />

        <FieldDescription className="text-center">
          Already verified?{" "}
          <Link href="/login" className="font-medium text-primary hover:font-semibold transition-all duration-300">
            Login
          </Link>
        </FieldDescription>
      </CardContent>
    </Card>
  );
}
