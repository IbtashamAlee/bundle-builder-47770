// Resolve a catalog image path against Vite's base URL so the build works
// from the site root or from a sub-folder.
const BASE = (import.meta.env && import.meta.env.BASE_URL) || './';

export const asset = (path) => (path ? BASE + path.replace(/^\//, '') : path);
