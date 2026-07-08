"use client";

import { MapPinIcon } from "@phosphor-icons/react";
import { Map, MapControls, MapMarker, MarkerContent, MarkerTooltip } from "@/components/ui/map";

interface ShopLocationMapProps {
  name: string;
  latitude: number;
  longitude: number;
}

export function ShopLocationMap({ name, latitude, longitude }: ShopLocationMapProps) {
  return (
    <div className="h-80 overflow-hidden rounded-lg border border-border">
      <Map center={[longitude, latitude]} zoom={15}>
        <MapControls />
        <MapMarker longitude={longitude} latitude={latitude}>
          <MarkerContent>
            <div className="flex size-7 items-center justify-center rounded-full bg-foreground text-background shadow-md">
              <MapPinIcon weight="fill" className="size-3.5" />
            </div>
          </MarkerContent>
          <MarkerTooltip offset={20} className="bg-foreground text-background">
            {name}
          </MarkerTooltip>
        </MapMarker>
      </Map>
    </div>
  );
}
