/**
 * Works out where the API is from VITE_API_URL.
 * - "https://api.example.com" → requests go to https://api.example.com/api/..., photos come from there too
 * - empty → same address as the website ("/api"), used by the dev proxy and when the API serves the website
 *
 * Every controller route starts with "api/", so "/api" is added here. An address that already ends in
 * "/api" is accepted too and never gets it twice.
 */
export function apiAddress(apiUrl: string | undefined): { origin: string; baseUrl: string } {
  const origin = (apiUrl ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '')
  return { origin, baseUrl: `${origin}/api` }
}
