import { z } from "zod";
import { SHOP_CATEGORIES } from "@/lib/types/shop";

const categoryValues = SHOP_CATEGORIES.map((c) => c.value) as [string, ...string[]];

export const ShopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters." })
    .max(120, { error: "Name must be under 120 characters." }),
  description: z
    .string()
    .trim()
    .max(2000, { error: "Description must be under 2000 characters." })
    .optional(),
  category: z.enum(categoryValues, { error: "Select a category." }),
  placeId: z.string().trim().min(1, { error: "Select an address from the suggestions." }),
  formattedAddress: z.string().trim().min(1),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export type ShopFormState =
  | {
      errors?: {
        name?: string[];
        description?: string[];
        category?: string[];
        placeId?: string[];
        formattedAddress?: string[];
        latitude?: string[];
        longitude?: string[];
      };
      message?: string;
    }
  | undefined;
