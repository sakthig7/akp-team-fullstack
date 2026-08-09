// Uploaded files (player photos, gallery media, news covers, registration
// photos) are stored on the BACKEND and referenced by a relative path like
// "/uploads/players/xxx.jpg". In local dev, Vite's server proxy silently
// forwards those requests to the backend, so relative paths "just work" —
// but that proxy only exists in `npm run dev`, not in a production build.
// Once deployed, the frontend and backend are different domains, so we must
// explicitly prefix the backend's origin onto every relative upload path.
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export const fileUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path; // already absolute
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
};
