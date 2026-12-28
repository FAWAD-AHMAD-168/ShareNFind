import Image from "next/image";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";

import { LoginForm } from "../client/login-form";

export function LoginSection() {
  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <div className="flex flex-col gap-6 p-6 md:p-8">
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Welcome back</h1>
              <p className="text-balance text-muted-foreground">Log in to your ShareNFind account</p>
            </div>

            <LoginForm />

            <FieldDescription className="text-center">
              Don&apos;t have an account? <Link href="/register" className="font-medium text-primary hover:font-semibold transition-all duration-300">
                Register
              </Link>
            </FieldDescription>
          </div>

          <div className="relative hidden bg-muted md:block">
            <Image src="/images/auth/Login.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center">
        By continuing, you agree to our <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </FieldDescription>
    </div>
  );
}
