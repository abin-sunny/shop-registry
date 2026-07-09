import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, StorefrontIcon } from "@phosphor-icons/react/dist/ssr";
import { ShopForm } from "./shop-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Register a shop — Shop Registry",
};

export default function NewShopPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-6">
      <Card>
        <CardContent className="py-2">
          <Link
            href="/shops"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon size={16} weight="bold" />
            Back to shops
          </Link>

          <div className="mb-5 flex flex-col items-center text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
              <StorefrontIcon size={24} weight="fill" />
            </div>
            <h1 className="mt-3 font-heading text-xl font-bold tracking-tight text-foreground">
              Register a shop
            </h1>

          </div>

          <ShopForm />
        </CardContent>
      </Card>
    </div>
  );
}
