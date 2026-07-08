import type { Metadata } from "next";
import { ShopForm } from "./shop-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Register a shop — Shop Registry",
};

export default function NewShopPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Register a shop</CardTitle>
          <CardDescription>
            Add your business to the registry so customers can find it nearby.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ShopForm />
        </CardContent>
      </Card>
    </div>
  );
}
