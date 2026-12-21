import { normalizeRole } from './constants';

const ACCESS_TOKEN_KEY = 'cravedash_access_token';
const REFRESH_TOKEN_KEY = 'cravedash_refresh_token';
const USER_KEY = 'cravedash_user';
const LOCATION_KEY = 'cravedash_location';

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (access, refresh) => {
    if (access) localStorage.setItem(ACCESS_TOKEN_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  getUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed ? { ...parsed, role: normalizeRole(parsed.role) } : null;
    } catch {
      return null;
    }
  },
  setUser: (user) => {
    if (user) {
      // Never store sensitive fields like password
      const { password, ...safeUser } = user;
      safeUser.role = normalizeRole(safeUser.role);
      localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
    }
  },
  clearAuth: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  getLocation: () => {
    try {
      const raw = localStorage.getItem(LOCATION_KEY);
      return raw ? JSON.parse(raw) : { city: 'Bengaluru', area: 'Indiranagar' };
    } catch {
      return { city: 'Bengaluru', area: 'Indiranagar' };
    }
  },
  setLocation: (location) => {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(location));
  },
};
