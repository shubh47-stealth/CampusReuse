// Small helpers for map pins ({ lat, lng } in degrees).

export function isValidPin(pin) {
  return (
    !!pin &&
    typeof pin.lat === "number" &&
    typeof pin.lng === "number" &&
    Number.isFinite(pin.lat) &&
    Number.isFinite(pin.lng) &&
    pin.lat >= -90 &&
    pin.lat <= 90 &&
    pin.lng >= -180 &&
    pin.lng <= 180
  );
}

// About 10 cm precision is plenty, and keeps documents small
export function roundPin(pin) {
  const r = (n) => Math.round(n * 1e6) / 1e6;
  return { lat: r(pin.lat), lng: r(pin.lng) };
}

// Straight-line distance in whole metres (haversine)
export function metresBetween(a, b) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

// Opens the spot on openstreetmap.org with a marker on it
export function mapsLink(pin) {
  return `https://www.openstreetmap.org/?mlat=${pin.lat}&mlon=${pin.lng}#map=18/${pin.lat}/${pin.lng}`;
}
