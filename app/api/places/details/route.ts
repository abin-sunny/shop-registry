import { NextResponse } from "next/server";
import { z } from "zod";
import { getPlaceDetails } from "@/lib/google/places";

const querySchema = z.object({
  placeId: z.string().trim().min(1).max(300),
  sessionToken: z.string().trim().min(1).max(200),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    placeId: searchParams.get("placeId"),
    sessionToken: searchParams.get("sessionToken"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const details = await getPlaceDetails(
      parsed.data.placeId,
      parsed.data.sessionToken
    );
    return NextResponse.json(details);
  } catch (error) {
    console.error("Place details error:", error);
    return NextResponse.json(
      { error: "Failed to fetch place details" },
      { status: 502 }
    );
  }
}
