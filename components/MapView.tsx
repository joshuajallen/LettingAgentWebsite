"use client";
// Leaflet + OpenStreetMap, loaded only when someone opens the map. Every pin is already
// moved 150-400 m off the real spot (lib/parse.ts), and the property page draws an area, not a pin.
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { moneyShort } from "@/lib/format";
import type { Card } from "@/lib/types";

type Props =
  | { mode: "pins"; cards: Card[] }
  | { mode: "area"; lat: number; lng: number; label: string };

const shortPrice = (c: Card) => (c.price == null ? "Ask" : moneyShort(c.price, "").trim());

export default function MapView(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const key = props.mode === "pins" ? props.cards.map((c) => c.id).join() : `${props.lat},${props.lng}`;

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

      if (props.mode === "area") {
        L.circle([props.lat, props.lng], { radius: 500, className: "map-area" }).addTo(map);
        map.setView([props.lat, props.lng], 14);
        return;
      }
      const bounds: [number, number][] = [];
      for (const c of props.cards) {
        // Leaflet positions the outer element with a transform, so the label is an inner span.
        // Text set through the DOM, never innerHTML, so a title from the Sheet can't inject markup.
        const label = document.createElement("span");
        label.className = "map-pin__label";
        label.textContent = shortPrice(c);
        const icon = L.divIcon({ className: "map-pin", html: label, iconSize: [0, 0] });
        const marker = L.marker([c.lat, c.lng], { icon, keyboard: true, title: `${c.title}, ${shortPrice(c)}` }).addTo(map);
        const pop = document.createElement("a");
        pop.href = `/property/${c.slug}`;
        pop.className = "map-pop";
        const t = document.createElement("strong");
        t.textContent = c.title;
        const s = document.createElement("span");
        s.textContent = `${c.suburb}, ${c.id}`;
        pop.append(t, s);
        marker.bindPopup(pop, { closeButton: true });
        bounds.push([c.lat, c.lng]);
      }
      // Open on the city with the most matches; a Mombasa pin shouldn't zoom Nairobi out to all of Kenya.
      const byCity = new Map<string, [number, number][]>();
      props.cards.forEach((c, i) => byCity.set(c.city, [...(byCity.get(c.city) ?? []), bounds[i]]));
      const main = [...byCity.values()].sort((a, b) => b.length - a.length)[0];
      if (main?.length) map.fitBounds(main, { padding: [40, 40], maxZoom: 15 });
      else map.setView([-1.2864, 36.8172], 12);
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div
      ref={el}
      className={`map map--${props.mode}`}
      role="region"
      aria-label={props.mode === "area" ? `Map of the area around ${props.label}` : "Map of matching homes"}
    />
  );
}
