
import { redirect } from "next/navigation";

// The admin portal has no home page of its own: go to the dashboard.
// AdminGuard sends anyone who is not a signed-in admin to /login instead.
export default function Home() {
  redirect("/dashboard");
}
