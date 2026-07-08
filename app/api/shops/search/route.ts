import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { searchShops } from "@/lib/shops/queries";
import { SHOP_CATEGORIES } from "@/lib/types/shop";

const categoryValues = SHOP_CATEGORIES.map((c) => c.value) as [string, ...string[]];

const querySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radius: z.coerce.number().positive().max(50000).default(5000),
  category: z.enum(categoryValues).optional(),
  q: z.string().trim().max(120).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    lat: searchParams.get("lat") ?? undefined,
    lng: searchParams.get("lng") ?? undefined,
    radius: searchParams.get("radius") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search parameters" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  try {
    const shops = await searchShops(supabase, parsed.data);
    return NextResponse.json({ shops });
  } catch (error) {
    console.error("Shop search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
