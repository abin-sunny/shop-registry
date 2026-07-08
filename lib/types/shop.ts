// Keep in sync with the `category` check constraint in
// supabase/migrations/0001_init.sql.
export const SHOP_CATEGORIES = [
  { value: "restaurant", label: "Restaurant" },
  { value: "cafe", label: "Cafe" },
  { value: "retail", label: "Retail" },
  { value: "grocery", label: "Grocery" },
  { value: "health_beauty", label: "Health & Beauty" },
  { value: "services", label: "Services" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other" },
] as const;

export type ShopCategory = (typeof SHOP_CATEGORIES)[number]["value"];

export function categoryLabel(value: string): string {
  return SHOP_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  category: ShopCategory;
  formatted_address: string;
  place_id: string;
  latitude: number;
  longitude: number;
  created_at: string;
  updated_at: string;
}

export interface NearbyShop {
  id: string;
  name: string;
  description: string | null;
  category: ShopCategory;
  formatted_address: string;
  latitude: number;
  longitude: number;
  distance_meters: number | null;
}

/** Resolved address value produced by the AddressAutocomplete component. */
export interface ResolvedPlace {
  placeId: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
}
