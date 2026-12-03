const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'https://hiresphere-frontend-beta.vercel.app',
];

const normalizeOrigin = (url = '') => url.trim().replace(/\/+$/, '');

/**
 * Returns the deduplicated list of allowed CORS origins from CLIENT_URL + defaults.
 * @returns {string[]}
 */
export const getAllowedOrigins = () => {
  const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return [...new Set([...DEFAULT_ORIGINS, ...envOrigins])];
};

/**
 * Shared CORS origin callback for Express and Socket.IO.
 */
export const corsOriginValidator = (origin, callback) => {
  if (!origin) return callback(null, true);
  const allowed = getAllowedOrigins();
  if (allowed.includes(normalizeOrigin(origin))) {
    return callback(null, true);
  }
  return callback(null, false);
};
