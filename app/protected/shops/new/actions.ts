"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPlaceDetails } from "@/lib/google/places";
import { ShopSchema, type ShopFormState } from "@/lib/validation/shop";

export async function createShop(
  _state: ShopFormState,
  formData: FormData
): Promise<ShopFormState> {
  const parsed = ShopSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    category: formData.get("category"),
    placeId: formData.get("placeId"),
    formattedAddress: formData.get("formattedAddress"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Your session has expired. Please log in again." };
  }

  // Re-verify the address against Google rather than trusting the client-submitted
  // placeId/formattedAddress/latitude/longitude, which are just hidden form fields
  // an attacker could edit before submitting.
  let place;
  try {
    place = await getPlaceDetails(parsed.data.placeId, crypto.randomUUID());
  } catch (error) {
    console.error("Place verification error:", error);
    return {
      errors: { placeId: ["Couldn't verify that address. Please select it again."] },
    };
  }

  const { data, error } = await supabase
    .from("shops")
    .insert({
      owner_id: user.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      category: parsed.data.category,
      place_id: place.placeId,
      formatted_address: place.formattedAddress,
      latitude: place.latitude,
      longitude: place.longitude,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Shop creation error:", error);
    return { message: "Failed to register shop. Please try again." };
  }

  redirect(`/shops/${data.id}`);
}
