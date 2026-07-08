import { NextResponse } from "next/server";
import { z } from "zod";
import { autocompletePlaces } from "@/lib/google/places";

const bodySchema = z.object({
  input: z.string().trim().min(1).max(200),
  sessionToken: z.string().trim().min(1).max(200),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const suggestions = await autocompletePlaces(
      parsed.data.input,
      parsed.data.sessionToken
    );
    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Places autocomplete error:", error);
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
      { status: 502 }
    );
  }
}
