import "server-only";
import { serverEnv } from "@/lib/env.server";

const PLACES_API_BASE = "https://places.googleapis.com/v1";

export interface PlaceSuggestion {
  placeId: string;
  mainText: string;
  secondaryText: string;
}

interface AutocompleteApiResponse {
  suggestions?: Array<{
    placePrediction?: {
      placeId: string;
      structuredFormat?: {
        mainText?: { text: string };
        secondaryText?: { text: string };
      };
      text?: { text: string };
    };
  }>;
}

/** Autocomplete (New) — https://developers.google.com/maps/documentation/places/web-service/place-autocomplete */
export async function autocompletePlaces(
  input: string,
  sessionToken: string
): Promise<PlaceSuggestion[]> {
  const res = await fetch(`${PLACES_API_BASE}/places:autocomplete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": serverEnv.GOOGLE_PLACES_API_KEY,
    },
    body: JSON.stringify({
      input,
      sessionToken,
      includedPrimaryTypes: ["street_address", "premise", "subpremise", "establishment"],
    }),
  });

  if (!res.ok) {
    throw new Error(`Places autocomplete failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as AutocompleteApiResponse;

  return (data.suggestions ?? [])
    .map((s) => s.placePrediction)
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      placeId: p.placeId,
      mainText: p.structuredFormat?.mainText?.text ?? p.text?.text ?? "",
      secondaryText: p.structuredFormat?.secondaryText?.text ?? "",
    }));
}

interface PlaceDetailsApiResponse {
  id: string;
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
}

export interface PlaceDetails {
  placeId: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
}

/** Place Details (New) — https://developers.google.com/maps/documentation/places/web-service/place-details */
export async function getPlaceDetails(
  placeId: string,
  sessionToken: string
): Promise<PlaceDetails> {
  const res = await fetch(
    `${PLACES_API_BASE}/places/${encodeURIComponent(placeId)}?sessionToken=${encodeURIComponent(sessionToken)}`,
    {
      headers: {
        "X-Goog-Api-Key": serverEnv.GOOGLE_PLACES_API_KEY,
        "X-Goog-FieldMask": "id,formattedAddress,location",
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Place details failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as PlaceDetailsApiResponse;

  if (!data.location || !data.formattedAddress) {
    throw new Error("Place details response missing location or address");
  }

  return {
    placeId: data.id,
    formattedAddress: data.formattedAddress,
    latitude: data.location.latitude,
    longitude: data.location.longitude,
  };
}
