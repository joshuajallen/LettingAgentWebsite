"use client";
// Loads Leaflet only when the map scrolls near the screen: most visitors on 3G never pay for it.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="map map--area map--loading">Loading the map…</div> });

export function AreaMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { rootMargin: "400px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      {show ? <MapView mode="area" lat={lat} lng={lng} label={label} /> : <div className="map map--area map--loading">Map of {label}</div>}
    </div>
  );
}
