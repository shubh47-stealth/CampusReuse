// Optional "pin it on the map" field for the report form (OpenStreetMap).
// value: { lat, lng } or null. The student taps the map or drags the pin; "Use my location" uses the browser.
import { useEffect, useRef, useState } from "react";
import { LocateFixed, X } from "lucide-react";
import { PIN_COLORS } from "../../config/maps";
import { roundPin } from "../../services/geo";
import MapNotice from "./MapNotice";

export default function PinPicker({ value, onChange, type = "lost" }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const libRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const startRef = useRef(value);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [note, setNote] = useState("");

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Create the map once
  useEffect(() => {
    let cancelled = false;
    import("../../services/leafletMap")
      .then((lib) => {
        if (cancelled || !boxRef.current) return;
        const start = startRef.current;
        const map = lib.createMap(boxRef.current, {
          center: start || undefined,
          onTilesFailed: () => !cancelled && setStatus("error"),
        });
        const marker = lib.createMarker(start || map.getCenter(), {
          color: PIN_COLORS.lost,
          title: "Your pin",
          draggable: true,
        });
        map.on("click", (e) => onChangeRef.current(roundPin(lib.toPin(e.latlng))));
        marker.on("dragend", () => onChangeRef.current(roundPin(lib.toPin(marker.getLatLng()))));
        libRef.current = lib;
        mapRef.current = map;
        markerRef.current = marker;
        setStatus("ready");
      })
      .catch((err) => {
        console.warn("Map unavailable:", err);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Keep the marker in step with the value and the report type
  useEffect(() => {
    const marker = markerRef.current;
    const map = mapRef.current;
    if (status !== "ready" || !marker || !map) return;
    marker.setIcon(libRef.current.pinIcon(PIN_COLORS[type] || PIN_COLORS.lost));
    if (value) {
      marker.setLatLng([value.lat, value.lng]);
      if (!map.hasLayer(marker)) marker.addTo(map);
    } else {
      marker.remove();
    }
  }, [value, type, status]);

  function locateMe() {
    if (!navigator.geolocation) {
      setNote("This browser can't share your location. Tap the map instead.");
      return;
    }
    setNote("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pin = roundPin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        onChangeRef.current(pin);
        mapRef.current?.panTo([pin.lat, pin.lng]);
        setNote("");
      },
      () => setNote("Location permission was denied. Tap the map instead."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div>
      <p id="pin-label" className="block text-sm font-medium text-gray-700 mb-1">
        Pin it on the map <span className="font-normal text-gray-500">(optional)</span>
      </p>
      <div
        className="relative isolate h-64 overflow-hidden rounded-lg border border-gray-300"
        aria-labelledby="pin-label"
        role="group"
      >
        <div ref={boxRef} className="h-full w-full" />
        {status !== "ready" && (
          <div className="absolute inset-0 z-[1000]">
            <MapNotice status={status} />
          </div>
        )}
      </div>
      {status === "ready" && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={locateMe}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            Use my location
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChangeRef.current(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear pin
            </button>
          )}
          <span className="text-xs text-gray-500" aria-live="polite">
            {note || (value ? "Pinned. Drag it to adjust." : "Tap the map where it was")}
          </span>
        </div>
      )}
      <p className="text-xs text-gray-500 mt-2">
        Only signed-in students see the pin. Pin a spot on campus, never your room.
      </p>
    </div>
  );
}
