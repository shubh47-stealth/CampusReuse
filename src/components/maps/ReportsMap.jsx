// Map view of open Lost & Found reports (OpenStreetMap). Lost pins are coral, found pins green.
// Tapping a pin shows that report's card beside the map (below it on phones).
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { PIN_COLORS } from "../../config/maps";
import { isValidPin } from "../../services/geo";
import LostFoundCard from "../lostfound/LostFoundCard";
import MapNotice from "./MapNotice";

export default function ReportsMap({ lost, found, currentUid }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const libRef = useRef(null);
  const markersRef = useRef(new Map()); // report id -> marker
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [selectedId, setSelectedId] = useState(null);

  const all = [...(lost || []), ...(found || [])];
  const pinned = all.filter((r) => isValidPin(r.pin));
  const unpinned = all.length - pinned.length;
  const selected = pinned.find((r) => r.id === selectedId) || null;

  useEffect(() => {
    let cancelled = false;
    const markers = markersRef.current;
    import("../../services/leafletMap")
      .then((lib) => {
        if (cancelled || !boxRef.current) return;
        libRef.current = lib;
        mapRef.current = lib.createMap(boxRef.current, {
          onTilesFailed: () => !cancelled && setStatus("error"),
        });
        mapRef.current.on("click", () => setSelectedId(null));
        setStatus("ready");
      })
      .catch((err) => {
        console.warn("Map unavailable:", err);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      markers.clear();
      mapRef.current?.remove(); // also removes its markers
      mapRef.current = null;
    };
  }, []);

  // Add, move and remove markers as reports change (the lists are live)
  const pinKey = pinned.map((r) => `${r.id}:${r.type}:${r.pin.lat},${r.pin.lng}`).join("|");
  useEffect(() => {
    const lib = libRef.current;
    const map = mapRef.current;
    if (status !== "ready" || !lib || !map) return;
    const markers = markersRef.current;
    const seen = new Set();
    for (const r of pinned) {
      seen.add(r.id);
      const isSelected = r.id === selectedId;
      let m = markers.get(r.id);
      if (!m) {
        m = lib.createMarker(r.pin, { color: PIN_COLORS[r.type], title: r.title }).addTo(map);
        // don't let the click reach the map, which would clear the selection
        m.on("click", (e) => {
          if (e.originalEvent) e.originalEvent.stopPropagation();
          setSelectedId(r.id);
        });
        markers.set(r.id, m);
      }
      m.setLatLng([r.pin.lat, r.pin.lng]);
      m.setIcon(lib.pinIcon(isSelected ? PIN_COLORS.selected : PIN_COLORS[r.type], isSelected ? 36 : 30));
      m.setZIndexOffset(isSelected ? 1000 : 0);
    }
    for (const [id, m] of markers) {
      if (!seen.has(id)) {
        m.remove();
        markers.delete(id);
      }
    }
    // pinned is rebuilt every render; pinKey says when it really changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinKey, selectedId, status]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 font-medium text-red-700">
            <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
            Lost {pinned.filter((r) => r.type === "lost").length}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-700" aria-hidden="true" />
            Found {pinned.filter((r) => r.type === "found").length}
          </span>
          {unpinned > 0 && (
            <span className="text-gray-500">
              {unpinned} {unpinned === 1 ? "report has no pin and only shows" : "reports have no pin and only show"} in the list
            </span>
          )}
        </div>
        <div className="relative isolate h-[60vh] min-h-[360px] overflow-hidden rounded-2xl border border-gray-200">
          <div ref={boxRef} className="h-full w-full" aria-label="Map of lost and found reports" role="region" />
          {status !== "ready" && (
            <div className="absolute inset-0 z-[1000]">
              <MapNotice status={status} />
            </div>
          )}
        </div>
      </div>

      <aside aria-live="polite">
        {selected ? (
          <LostFoundCard report={selected} currentUid={currentUid} />
        ) : (
          <div className="flex h-full min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center text-sm text-gray-500">
            <MapPin className="mb-2 h-5 w-5 text-emerald-700" aria-hidden="true" />
            Tap a pin to see the report
          </div>
        )}
      </aside>
    </div>
  );
}
