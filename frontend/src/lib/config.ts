const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!configuredApiUrl || configuredApiUrl.trim().length === 0) {
  throw new Error(
    'NEXT_PUBLIC_API_URL is missing. Add it to frontend/.env.local before starting the app.',
  );
}

export const API_URL = configuredApiUrl.replace(/\/$/, '');
export const USERS_PER_PAGE = 10;
