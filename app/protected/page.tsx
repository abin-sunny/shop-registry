import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ProtectedPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const email = data.claims.email as string | undefined;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Welcome back{email ? `, ${email}` : ""}</CardTitle>
          <CardDescription>
            Register a new shop or search the registry for shops nearby.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button render={<Link href="/protected/shops/new">Register a shop</Link>} />
          <Button variant="secondary" render={<Link href="/shops">Find shops</Link>} />
        </CardContent>
      </Card>
    </div>
  );
}
