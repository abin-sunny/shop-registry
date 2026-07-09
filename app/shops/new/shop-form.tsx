"use client";

import { useActionState, useState } from "react";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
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

function RequiredMark() {
  return <span className="text-destructive"> *</span>;
}

export function ShopForm() {
  const [state, action, pending] = useActionState(createShop, undefined);
  const [place, setPlace] = useState<ResolvedPlace | null>(null);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">
          Shop name
          <RequiredMark />
        </Label>
        <Input id="name" name="name" required maxLength={120} placeholder="e.g. Corner Coffee Co." />
        <FieldError messages={state?.errors?.name} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          placeholder="What you sell or what makes your shop worth a visit."
        />
        <FieldError messages={state?.errors?.description} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">
          Category
          <RequiredMark />
        </Label>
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

      <div className="space-y-1.5">
        <AddressAutocomplete
          label="Address"
          placeholder="Start typing the shop's address…"
          showSearchIcon
          onSelect={setPlace}
          onClear={() => setPlace(null)}
        />

        <FieldError
          messages={state?.errors?.placeId ?? state?.errors?.formattedAddress}
        />
        {place && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
            <CheckCircleIcon size={16} weight="fill" className="mt-px shrink-0" />
            <span>
              <span className="font-medium">Address verified:</span> {place.formattedAddress}
            </span>
          </div>
        )}
        <input type="hidden" name="placeId" value={place?.placeId ?? ""} />
        <input type="hidden" name="formattedAddress" value={place?.formattedAddress ?? ""} />
        <input type="hidden" name="latitude" value={place?.latitude ?? ""} />
        <input type="hidden" name="longitude" value={place?.longitude ?? ""} />
      </div>

      {state?.message && (
        <div
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          <WarningCircleIcon size={16} weight="fill" className="mt-0.5 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="space-y-2 pt-1">
        <Button type="submit" disabled={pending || !place} className="w-full">
          {pending ? "Registering…" : "Register shop"}
        </Button>
        {!place && (
          <p className="text-center text-xs text-muted-foreground">
            Select a verified address to enable registration.
          </p>
        )}
      </div>
    </form>
  );
}
