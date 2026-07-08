"use client";

import { useActionState, useState } from "react";
import { createShop } from "./actions";
import { AddressAutocomplete } from "@/components/places/address-autocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { SHOP_CATEGORIES } from "@/lib/types/shop";
import type { ResolvedPlace } from "@/lib/types/shop";

export function ShopForm() {
  const [state, action, pending] = useActionState(createShop, undefined);
  const [place, setPlace] = useState<ResolvedPlace | null>(null);

  return (
    <form action={action} className="space-y-5">
      <div>
        <Label htmlFor="name">Shop name</Label>
        <Input id="name" name="name" required maxLength={120} />
        <FieldError messages={state?.errors?.name} />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={4} maxLength={2000} />
        <FieldError messages={state?.errors?.description} />
      </div>

      <div>
        <Label htmlFor="category">Category</Label>
        <Select items={SHOP_CATEGORIES} name="category" required defaultValue="">
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {SHOP_CATEGORIES.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError messages={state?.errors?.category} />
      </div>

      <div>
        <AddressAutocomplete
          label="Address"
          placeholder="Start typing the shop's address…"
          onSelect={setPlace}
          onClear={() => setPlace(null)}
        />
        <FieldError
          messages={state?.errors?.placeId ?? state?.errors?.formattedAddress}
        />
        {place && (
          <p className="mt-1.5 text-xs text-muted-foreground">Locked in: {place.formattedAddress}</p>
        )}
        <input type="hidden" name="placeId" value={place?.placeId ?? ""} />
        <input type="hidden" name="formattedAddress" value={place?.formattedAddress ?? ""} />
        <input type="hidden" name="latitude" value={place?.latitude ?? ""} />
        <input type="hidden" name="longitude" value={place?.longitude ?? ""} />
      </div>

      {state?.message && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending || !place} className="w-full">
        {pending ? "Registering…" : "Register shop"}
      </Button>
    </form>
  );
}
