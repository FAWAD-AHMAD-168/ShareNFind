import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";

import { LoginForm } from "../client/login-form";

export function LoginSection() {
  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="flex flex-col justify-center gap-6 p-6 md:min-h-112 md:p-8">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Admin login</h1>
            <p className="text-balance text-muted-foreground">Log in to manage ShareNFind</p>
          </div>

          <LoginForm />
        </div>

        <div className="relative hidden bg-muted md:block">
          <Image src="/images/auth/register.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </CardContent>
    </Card>
  );
}
