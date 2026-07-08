"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { InputGroupAddon } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import type { ResolvedPlace } from "@/lib/types/shop";

interface Suggestion {
  placeId: string;
  mainText: string;
  secondaryText: string;
}

interface AddressAutocompleteProps {
  label?: string;
  placeholder?: string;
  onSelect: (place: ResolvedPlace) => void;
  onClear?: () => void;
  className?: string;
  showSearchIcon?: boolean;
}

function newSessionToken() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

function suggestionLabel(suggestion: Suggestion) {
  return `${suggestion.mainText}${suggestion.secondaryText ? `, ${suggestion.secondaryText}` : ""}`;
}

export function AddressAutocomplete({
  label,
  placeholder = "Search for an address…",
  onSelect,
  onClear,
  className,
  showSearchIcon = false,
}: AddressAutocompleteProps) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selected, setSelected] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionTokenRef = useRef(newSessionToken());
  // Bumped on every selection and on clear so a late-resolving place-details
  // fetch can tell it's stale and avoid overwriting a newer selection/clear.
  const detailsRequestIdRef = useRef(0);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery.trim().length < 3) return;

    const controller = new AbortController();

    async function fetchSuggestions() {
      setLoading(true);
      try {
        const res = await fetch("/api/places/autocomplete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: debouncedQuery,
            sessionToken: sessionTokenRef.current,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Autocomplete request failed");
        const data = (await res.json()) as { suggestions: Suggestion[] };
        setSuggestions(data.suggestions);
      } catch {
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setError("Couldn't fetch address suggestions. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchSuggestions();
    return () => controller.abort();
  }, [debouncedQuery]);

  function handleInputValueChange(value: string, eventDetails: { reason: string }) {
    setQuery(value);
    setError(null);

    if (eventDetails.reason === "input-change" || eventDetails.reason === "input-clear") {
      detailsRequestIdRef.current += 1;
      setSelected(null);
      onClear?.();
    }
  }

  async function handleValueChange(suggestion: Suggestion | null) {
    setSelected(suggestion);
    if (!suggestion) return;

    const requestId = ++detailsRequestIdRef.current;
    setResolving(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        placeId: suggestion.placeId,
        sessionToken: sessionTokenRef.current,
      });
      const res = await fetch(`/api/places/details?${params}`);
      if (!res.ok) throw new Error("Place details request failed");
      const details = (await res.json()) as {
        placeId: string;
        formattedAddress: string;
        latitude: number;
        longitude: number;
      };
      // A newer selection or a clear happened while this was in flight — drop it.
      if (detailsRequestIdRef.current !== requestId) return;
      onSelect(details);
      // Places API sessions end once details are fetched — start a fresh one.
      sessionTokenRef.current = newSessionToken();
    } catch {
      if (detailsRequestIdRef.current !== requestId) return;
      setSelected(null);
      setError("Couldn't lock in that address. Please try selecting it again.");
    } finally {
      if (detailsRequestIdRef.current === requestId) setResolving(false);
    }
  }

  return (
    <div>
      {label && (
        <Label htmlFor={inputId} className="mb-1.5">
          {label}
        </Label>
      )}
      <Combobox
        items={suggestions}
        filter={null}
        value={selected}
        onValueChange={handleValueChange}
        inputValue={query}
        onInputValueChange={handleInputValueChange}
        itemToStringLabel={suggestionLabel}
        isItemEqualToValue={(a: Suggestion, b: Suggestion) => a.placeId === b.placeId}
      >
        <ComboboxInput
          id={inputId}
          placeholder={placeholder}
          disabled={resolving}
          className={cn(className)}
        >
          {showSearchIcon && (
            <InputGroupAddon align="inline-start">
              <MagnifyingGlassIcon className="text-muted-foreground" />
            </InputGroupAddon>
          )}
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxEmpty>{loading ? "Searching…" : "No addresses found."}</ComboboxEmpty>
          <ComboboxList>
            {(suggestion: Suggestion) => (
              <ComboboxItem key={suggestion.placeId} value={suggestion}>
                <div className="flex flex-col">
                  <span className="text-foreground">{suggestion.mainText}</span>
                  {suggestion.secondaryText && (
                    <span className="text-xs text-muted-foreground">
                      {suggestion.secondaryText}
                    </span>
                  )}
                </div>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
