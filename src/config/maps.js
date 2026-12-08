// Map settings. The map uses free OpenStreetMap tiles, so there is no API key or billing.
export const CAMPUS_CENTER = { lat: 12.9411, lng: 77.5655 };
export const CAMPUS_ZOOM = 17;
export const NEARBY_METRES = 100;
export const PIN_COLORS = { lost: "#e8603f", found: "#17512f", selected: "#ebb431" };

// OpenStreetMap's own tile server. Its usage policy asks for the credit line below.
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
