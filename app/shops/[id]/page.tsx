import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { categoryLabel } from "@/lib/types/shop";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ShopLocationMap } from "@/components/shops/shop-location-map";

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: shop, error } = await supabase
    .from("shops")
    .select("id, name, description, category, formatted_address, latitude, longitude")
    .eq("id", id)
    .single();

  if (error) console.error("Shop lookup error:", error);
  if (!shop) notFound();

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <span className="inline-block w-fit rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
            {categoryLabel(shop.category)}
          </span>
          <CardTitle className="mt-2">{shop.name}</CardTitle>
          <CardDescription>{shop.formatted_address}</CardDescription>
        </CardHeader>
        <CardContent>
          {shop.description && (
            <p className="whitespace-pre-wrap text-sm text-foreground">{shop.description}</p>
          )}
          <div className="mt-4">
            <ShopLocationMap
              name={shop.name}
              latitude={shop.latitude}
              longitude={shop.longitude}
            />
          </div>
          <Link
            href="/shops"
            className={buttonVariants({ variant: "secondary", className: "mt-6" })}
          >
            Back to search
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
