import type { SupabaseClient } from "@supabase/supabase-js";
import type { NearbyShop } from "@/lib/types/shop";

export interface ShopSearchParams {
  lat?: number;
  lng?: number;
  radius?: number;
  category?: string;
  q?: string;
}

// Postgres treats unescaped `%`/`_` in a LIKE/ILIKE pattern as wildcards —
// escape them (and the escape character itself) so a literal search term
// like "100% Organic" doesn't match more broadly than intended.
function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

/**
 * Shared by the server-rendered initial listing (app/shops/page.tsx) and the
 * client-driven search endpoint (app/api/shops/search/route.ts) so both stay
 * in sync with a single query implementation.
 */
export async function searchShops(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any>,
  { lat, lng, radius = 5000, category, q }: ShopSearchParams
): Promise<NearbyShop[]> {
  if (lat !== undefined && lng !== undefined) {
    const { data, error } = await supabase.rpc("nearby_shops", {
      center_lat: lat,
      center_lng: lng,
      radius_meters: radius,
      category_filter: category ?? null,
      search_text: q ?? null,
    });

    if (error) throw error;
    return data ?? [];
  }

  let query = supabase
    .from("shops")
    .select(
      "id, name, description, category, formatted_address, latitude, longitude"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (category) query = query.eq("category", category);
  if (q) query = query.ilike("name", `%${escapeLikePattern(q)}%`);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((shop) => ({ ...shop, distance_meters: null }));
}
