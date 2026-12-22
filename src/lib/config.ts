function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

/** Path where the app is served. Always starts and ends with "/". */
export const BASE_PATH = (() => {
  const base = import.meta.env.BASE_URL || "/";
  return base.endsWith("/") ? base : `${base}/`;
})();

/**
 * True for builds made for a static host such as GitHub Pages. The deploy
 * workflow sets VITE_STATIC_HOST=true. In this mode the app does not call a
 * same-origin /api server.
 */
export const STATIC_HOST = String(import.meta.env.VITE_STATIC_HOST || "").toLowerCase() === "true";

/** Full URL of a separately hosted Team HQ server, without a trailing slash. */
export const API_ORIGIN = trimTrailingSlash(String(import.meta.env.VITE_API_URL || "").trim());

/** True when this build can talk to a Team HQ API (bundled or remote). */
export const HAS_API = !STATIC_HOST || API_ORIGIN.length > 0;

/** Base URL for API requests. Empty origin means the same host. */
export const API_BASE = `${API_ORIGIN}/api`;

/** Public URL of the source repository, when built by the GitHub Pages workflow. */
export const REPO_URL = trimTrailingSlash(String(import.meta.env.VITE_REPO_URL || "").trim());
