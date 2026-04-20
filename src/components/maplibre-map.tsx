"use client";

import { useEffect, useRef } from "react";
import maplibregl, { Map, Marker } from "maplibre-gl";
import type { Hike } from "@/components/hike-muna";

const trailCoordinates: Record<string, [number, number]> = {
  "mt-batulao-dayhike": [120.802, 14.041],
  "mt-ulap-eco-trail": [120.631, 16.331],
  "mt-pinatubo-crater-trek": [120.349, 15.142],
  "mt-daraitan-tinipak": [121.431, 14.602],
  "mt-pulag-ambangeg": [120.884, 16.599],
};

const philippinesCenter: [number, number] = [122.0, 12.8];

export function MapLibreMap({ hike }: { hike: Hike }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const coordinates = trailCoordinates[hike.id] ?? philippinesCenter;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    mapRef.current = new maplibregl.Map({
      container: containerRef.current,
      center: coordinates,
      zoom: coordinates === philippinesCenter ? 5 : 10,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        },
        layers: [
          {
            id: "osm",
            type: "raster",
            source: "osm",
          },
        ],
      },
    });

    mapRef.current.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "bottom-right"
    );

    return () => {
      markerRef.current?.remove();
      mapRef.current?.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, [coordinates]);

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    markerRef.current?.remove();
    markerRef.current = new maplibregl.Marker({ color: "#f6c76c" })
      .setLngLat(coordinates)
      .setPopup(
        new maplibregl.Popup({ offset: 18 }).setHTML(
          `<strong>${hike.name}</strong><br/>${hike.location}`
        )
      )
      .addTo(mapRef.current);

    mapRef.current.flyTo({
      center: coordinates,
      zoom: coordinates === philippinesCenter ? 5 : 10,
      essential: true,
    });
  }, [coordinates, hike.location, hike.name]);

  return (
    <div className="overflow-hidden rounded-[34px] bg-white shadow-[0_22px_70px_rgba(35,54,43,0.13)] ring-1 ring-[#ebe1ce]">
      <div ref={containerRef} className="h-[calc(100vh-9.5rem)] min-h-[560px] w-full lg:h-[760px]" />
    </div>
  );
}
