const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://let-s-connect-nine.vercel.app',
];

export function getAllowedOrigins() {
  const fromEnv = (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...fromEnv]));
}

export function isOriginAllowed(origin) {
  if (!origin) return true;
  if (process.env.NODE_ENV === 'development') return true;
  const normalized = origin.trim().replace(/\/$/, '');
  return getAllowedOrigins().includes(normalized);
}
