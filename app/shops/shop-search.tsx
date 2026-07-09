"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Map as MapLibreMap } from "maplibre-gl";
import { MapPinIcon } from "@phosphor-icons/react";
import {
  AddressAutocomplete,
  type AddressAutocompleteHandle,
} from "@/components/places/address-autocomplete";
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
import { Map, MapControls, MapMarker, MarkerContent, MarkerTooltip } from "@/components/ui/map";
import { cn } from "@/lib/utils";
import { SHOP_CATEGORIES, categoryLabel } from "@/lib/types/shop";
import type { NearbyShop, ResolvedPlace } from "@/lib/types/shop";

const RADIUS_OPTIONS = [
  { value: 1000, label: "1 km" },
  { value: 5000, label: "5 km" },
  { value: 10000, label: "10 km" },
  { value: 25000, label: "25 km" },
];

// Base UI's <SelectValue> only shows an item's label instead of its raw
// value when the root is given this `items` list — SelectItem children
// alone aren't enough (see https://base-ui.com/react/components/select).
const CATEGORY_ITEMS = [{ value: "", label: "All categories" }, ...SHOP_CATEGORIES];

// Fallback view when there's no search location and no results yet — a wide
// shot of the continental US rather than zooming in on any single shop.
const DEFAULT_CENTER: [number, number] = [-98.5795, 39.8283];
const DEFAULT_ZOOM = 3.2;

type SearchResult = NearbyShop;

export function ShopSearch({ initialResults }: { initialResults: SearchResult[] }) {
  const [place, setPlace] = useState<ResolvedPlace | null>(null);
  const [radius, setRadius] = useState(5000);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>(initialResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [activeShopId, setActiveShopId] = useState<string | null>(initialResults[0]?.id ?? null);
  // Bumped on clear to remount <AddressAutocomplete>, whose selected address
  // lives in its own internal state and can't be reset from here otherwise.
  const [autocompleteKey, setAutocompleteKey] = useState(0);

  const mapRef = useRef<MapLibreMap | null>(null);
  const addressRef = useRef<AddressAutocompleteHandle | null>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  // Bumped on every call so an out-of-order response from a superseded search
  // can detect it's stale and skip applying its (now-outdated) results.
  const searchRequestIdRef = useRef(0);

  const runSearch = useCallback(
    async (overrides?: Partial<{ lat: number; lng: number; radius: number }>) => {
      const requestId = ++searchRequestIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        const lat = overrides?.lat ?? place?.latitude;
        const lng = overrides?.lng ?? place?.longitude;
        if (lat !== undefined && lng !== undefined) {
          params.set("lat", String(lat));
          params.set("lng", String(lng));
          params.set("radius", String(overrides?.radius ?? radius));
        }
        if (category) params.set("category", category);
        if (query.trim()) params.set("q", query.trim());

        const res = await fetch(`/api/shops/search?${params}`);
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as { shops: SearchResult[] };
        if (searchRequestIdRef.current !== requestId) return;
        setResults(data.shops);
        setActiveShopId(data.shops[0]?.id ?? null);
      } catch {
        if (searchRequestIdRef.current !== requestId) return;
        setError("Couldn't load shops. Please try again.");
      } finally {
        if (searchRequestIdRef.current === requestId) setLoading(false);
      }
    },
    [place, radius, category, query]
  );

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setError("Geolocation isn't available in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setPlace({ placeId: "", formattedAddress: "Current location", latitude: lat, longitude: lng });
        addressRef.current?.setText("Current location");
        setLocating(false);
        runSearch({ lat, lng });
      },
      () => {
        setError("Couldn't access your location.");
        setLocating(false);
      }
    );
  }

  // Resets every filter and the result list back to the initial page load.
  // Invalidates any in-flight search so a late response can't repopulate results.
  const clearSearch = useCallback(() => {
    searchRequestIdRef.current += 1;
    setPlace(null);
    setRadius(5000);
    setCategory("");
    setQuery("");
    setResults(initialResults);
    setActiveShopId(initialResults[0]?.id ?? null);
    setError(null);
    setLoading(false);
    setAutocompleteKey((key) => key + 1);
  }, [initialResults]);

  const isFiltered =
    Boolean(place) ||
    Boolean(category) ||
    query.trim().length > 0 ||
    results !== initialResults;

  function selectShop(id: string, { scroll = false }: { scroll?: boolean } = {}) {
    setActiveShopId(id);
    if (scroll) {
      itemRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  const mapView = useMemo<{ center: [number, number]; zoom: number }>(() => {
    const activeShop = results.find((shop) => shop.id === activeShopId);
    if (activeShop) return { center: [activeShop.longitude, activeShop.latitude], zoom: 14 };
    if (place) return { center: [place.longitude, place.latitude], zoom: 12 };
    if (results.length > 0) {
      const avgLat = results.reduce((sum, shop) => sum + shop.latitude, 0) / results.length;
      const avgLng = results.reduce((sum, shop) => sum + shop.longitude, 0) / results.length;
      return { center: [avgLng, avgLat], zoom: 11 };
    }
    return { center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM };
  }, [activeShopId, place, results]);

  useEffect(() => {
    mapRef.current?.flyTo({ center: mapView.center, zoom: mapView.zoom, duration: 600 });
  }, [mapView]);

  return (
    <div className="grid gap-8 lg:grid-cols-[440px_1fr] lg:items-start">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-4xl font-black tracking-tight text-foreground">
            Find Shops Nearby
          </h1>
          <p className="mt-2 text-lg text-muted-foreground italic">
            From the map to your doorstep.

          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <AddressAutocomplete
              key={autocompleteKey}
              ref={addressRef}
              placeholder="Search by city, neighborhood, or address…"
              onSelect={(selectedPlace) => {
                setPlace(selectedPlace);
                runSearch({ lat: selectedPlace.latitude, lng: selectedPlace.longitude });
              }}
              onClear={() => setPlace(null)}
              showSearchIcon
              className="h-12 rounded-full border-2 border-foreground pl-3 text-base"
            />
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={useMyLocation}
              disabled={locating}
              className="mt-1 h-auto p-0 text-xs"
            >
              {locating ? "Locating…" : "Use my current location"}
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label className="pb-2" htmlFor="radius">Radius</Label>
              <Select
                items={RADIUS_OPTIONS}
                value={radius}
                onValueChange={(value) => setRadius(Number(value))}
                disabled={!place}
              >
                <SelectTrigger id="radius" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RADIUS_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="pb-2" htmlFor="q">Shop name</Label>
              <Input
                id="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Blue Bottle"
              />
            </div>
            <div>
              <Label className="pb-2" htmlFor="category">Category</Label>
              <Select
                items={CATEGORY_ITEMS}
                value={category}
                onValueChange={(value) => setCategory(value ?? "")}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {SHOP_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => runSearch()} disabled={loading} className="w-fit rounded-full px-6">
              {loading ? "Searching…" : "Search shops"}
            </Button>
            {isFiltered && (
              <Button
                type="button"
                variant="outline"
                onClick={clearSearch}
                disabled={loading}
                className="w-fit rounded-full px-6"
              >
                Clear search
              </Button>
            )}
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <p className="font-heading text-sm font-bold text-foreground">
          {results.length} {results.length === 1 ? "shop" : "shops"} found nearby.
        </p>

        <ul className="flex flex-col gap-3 lg:max-h-[calc(100vh-24rem)] lg:overflow-y-auto lg:pr-1">
          {results.map((shop) => {
            const isActive = shop.id === activeShopId;
            return (
              <li
                key={shop.id}
                ref={(el) => {
                  itemRefs.current[shop.id] = el;
                }}
              >
                <Link
                  href={`/shops/${shop.id}`}
                  onMouseEnter={() => selectShop(shop.id)}
                  onFocus={() => selectShop(shop.id)}
                  className={cn(
                    "block rounded-xl border-2 p-4 transition-colors",
                    isActive
                      ? "border-accent-foreground/30 bg-accent"
                      : "border-border hover:border-foreground/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {categoryLabel(shop.category)}
                      </span>
                      <h3 className="mt-1 font-heading text-lg font-bold text-foreground">{shop.name}</h3>
                      <p className="text-sm text-muted-foreground">{shop.formatted_address}</p>
                    </div>
                    {shop.distance_meters !== null && shop.distance_meters !== undefined && (
                      <span className="shrink-0 text-sm font-semibold text-foreground">
                        {(shop.distance_meters / 1000).toFixed(1)} km
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
          {!loading && results.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No shops found. Try a different search.
            </p>
          )}
        </ul>
      </div>

      <div className="h-[70vh] overflow-hidden rounded-2xl border-2 border-foreground lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)]">
        <Map ref={mapRef} center={mapView.center} zoom={mapView.zoom}>
          <MapControls
            showLocate
            onLocate={({ latitude, longitude }) => {
              setPlace({ placeId: "", formattedAddress: "Current location", latitude, longitude });
              addressRef.current?.setText("Current location");
              runSearch({ lat: latitude, lng: longitude });
            }}
          />
          {results.map((shop) => {
            const isActive = shop.id === activeShopId;
            return (
              <MapMarker
                key={shop.id}
                longitude={shop.longitude}
                latitude={shop.latitude}
                onClick={() => selectShop(shop.id, { scroll: true })}
              >
                <MarkerContent>
                  <div
                    className={cn(
                      "flex items-center justify-center rounded-full border-2 border-background shadow-md transition-all",
                      isActive ? "size-8 bg-foreground text-background" : "size-5 bg-accent-foreground text-background"
                    )}
                  >
                    <MapPinIcon weight="fill" className={isActive ? "size-4" : "size-2.5"} />
                  </div>
                </MarkerContent>
                <MarkerTooltip offset={20} className="bg-foreground text-background">
                  {shop.name}
                </MarkerTooltip>
              </MapMarker>
            );
          })}
        </Map>
      </div>
    </div>
  );
}
