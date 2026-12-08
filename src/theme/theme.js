// Light or dark theme. A saved choice wins; otherwise the device setting decides.
// index.html applies the same rule before the page paints, so there is no flash.
const KEY = "cr-theme";
const media = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const listeners = new Set();

function saved() {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null; // storage blocked (private mode): follow the device
  }
}

export function getTheme() {
  return saved() || (media?.matches ? "dark" : "light");
}

function apply() {
  document.documentElement.classList.toggle("dark", getTheme() === "dark");
  listeners.forEach((fn) => fn());
}

export function setTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // not saved, but still switch for this visit
  }
  document.documentElement.classList.toggle("dark", theme === "dark");
  listeners.forEach((fn) => fn());
}

export function subscribeTheme(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Follow the device when the user hasn't picked a theme
media?.addEventListener("change", () => {
  if (!saved()) apply();
});
