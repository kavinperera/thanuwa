/**
 * The site can live under a sub-path (GitHub Pages serves it at /thanuwa/). Everything inside
 * the app uses root paths such as /songs; these helpers add or remove the prefix at the edges.
 */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** App path → real URL path, e.g. /songs → /thanuwa/songs. */
export const href = (path: string) => (BASE && path === '/' ? `${BASE}/` : BASE + path);

/** Real URL path → app path, e.g. /thanuwa/songs → /songs. */
export function appPath(path: string = location.pathname): string {
  if (!BASE) return path;
  if (path === BASE || path.startsWith(`${BASE}/`)) return path.slice(BASE.length) || '/';
  return path;
}
