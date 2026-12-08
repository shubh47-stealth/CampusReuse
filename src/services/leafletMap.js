// Leaflet + OpenStreetMap, loaded only on pages that show a map.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAMPUS_CENTER, CAMPUS_ZOOM, TILE_ATTRIBUTION, TILE_URL } from "../config/maps";

// A map with OpenStreetMap tiles. onTilesFailed runs if no tile could load (offline).
export function createMap(el, { center = CAMPUS_CENTER, zoom = CAMPUS_ZOOM, onTilesFailed } = {}) {
  const map = L.map(el, {
    center: [center.lat, center.lng],
    zoom,
    scrollWheelZoom: false, // the page scrolls past the map; use + / - or pinch to zoom
  });
  let loaded = false;
  L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTRIBUTION })
    .on("tileload", () => {
      loaded = true;
    })
    .on("tileerror", () => {
      if (!loaded) onTilesFailed?.();
    })
    .addTo(map);
  // The container may still be settling its size on first paint
  setTimeout(() => map.invalidateSize(), 0);
  return map;
}

// A teardrop pin in one of the app's colours
export function pinIcon(color, size = 30) {
  const h = Math.round((size * 40) / 30);
  return L.divIcon({
    className: "",
    iconSize: [size, h],
    iconAnchor: [size / 2, h - 1],
    html:
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 30 40" aria-hidden="true">` +
      `<path d="M15 39C15 39 2 23 2 14a13 13 0 0 1 26 0c0 9-13 25-13 25z" fill="${color}" stroke="#fff" stroke-width="2"/>` +
      `<circle cx="15" cy="14" r="5" fill="#fff"/></svg>`,
  });
}

export function createMarker(pin, { color, title, draggable = false } = {}) {
  return L.marker([pin.lat, pin.lng], { icon: pinIcon(color), title, alt: title, draggable });
}

// Leaflet's { lat, lng } to a stored pin
export const toPin = (latlng) => ({ lat: latlng.lat, lng: latlng.lng });
