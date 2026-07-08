import type { Metadata } from "next";
import { ShopSearch } from "./shop-search";
import { createClient } from "@/lib/supabase/server";
import { searchShops } from "@/lib/shops/queries";

export const metadata: Metadata = {
  title: "Find shops — Shop Registry",
};

export default async function ShopsPage() {
  const supabase = await createClient();
  const initialResults = await searchShops(supabase, {}).catch(() => []);

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 lg:px-6 lg:py-10">
      <ShopSearch initialResults={initialResults} />
    </div>
  );
}
