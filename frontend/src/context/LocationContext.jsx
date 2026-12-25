import { createContext, useCallback, useContext, useMemo, useState } from 'react';

export const CITIES = [
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
  { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Erode', lat: 11.3410, lng: 77.7172 },
  { name: 'Villupuram', lat: 11.9401, lng: 79.4861 },
  { name: 'Thoothukudi', lat: 8.7642, lng: 78.1348 },
  { name: 'Salem', lat: 11.6643, lng: 78.1460 },
  { name: 'Trichy', lat: 10.7905, lng: 78.7047 },
  { name: 'Tirunelveli', lat: 8.7139, lng: 77.7567 },
  { name: 'Karaikudi', lat: 10.0731, lng: 78.7804 },
  { name: 'Thanjavur', lat: 10.7870, lng: 79.1378 },
  { name: 'Kumbakonam', lat: 10.9602, lng: 79.3845 },
  { name: 'Nagercoil', lat: 8.1833, lng: 77.4119 },
  { name: 'Kallakurichi', lat: 11.7384, lng: 78.9639 },
];

const CITY_ALIASES = {
  bangalore: 'Bengaluru',
  bengaluru: 'Bengaluru',
  tiruchirappalli: 'Trichy',
  trichy: 'Trichy',
  tuticorin: 'Thoothukudi',
  thoothukudi: 'Thoothukudi',
  kovai: 'Coimbatore',
  coimbatore: 'Coimbatore',
  chennai: 'Chennai',
  madras: 'Chennai',
  tambaram: 'Chennai',
  chromepet: 'Chennai',
  pallavaram: 'Chennai',
  avadi: 'Chennai',
  ambattur: 'Chennai',
  sholinganallur: 'Chennai',
  madurai: 'Madurai',
  erode: 'Erode',
  villupuram: 'Villupuram',
  viluppuram: 'Villupuram',
  salem: 'Salem',
  tirunelveli: 'Tirunelveli',
  nellai: 'Tirunelveli',
  karaikudi: 'Karaikudi',
  thanjavur: 'Thanjavur',
  tanjore: 'Thanjavur',
  kumbakonam: 'Kumbakonam',
  nagercoil: 'Nagercoil',
  kanyakumari: 'Nagercoil',
  kallakurichi: 'Kallakurichi',
  kallakkurichi: 'Kallakurichi',
  chinnasalem: 'Kallakurichi',
  ulundurpet: 'Kallakurichi',
  sankarapuram: 'Kallakurichi',
  thiyagadurugam: 'Kallakurichi',
};

export function matchKnownCity(raw) {
  if (!raw) return '';
  const low = String(raw).trim().toLowerCase();
  if (CITY_ALIASES[low]) return CITY_ALIASES[low];
  for (const [alias, canonical] of Object.entries(CITY_ALIASES)) {
    const regex = new RegExp(`\\b${alias}\\b`, 'i');
    if (regex.test(low)) return canonical;
  }
  return '';
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const p1 = toRad(lat1);
  const p2 = toRad(lat2);
  const dp = toRad(lat2 - lat1);
  const dl = toRad(lng2 - lng1);
  const a =
    Math.sin(dp / 2) ** 2 +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestCity(lat, lng) {
  let best = CITIES[0];
  let bestDist = Infinity;
  for (const c of CITIES) {
    const d = haversineKm(lat, lng, c.lat, c.lng);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return {
    name: best.name,
    distanceKm: Math.round(bestDist * 10) / 10,
  };
}

export async function reverseGeocode(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=16&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address || {};
    const areaParts = [
      addr.suburb,
      addr.neighbourhood,
      addr.quarter,
      addr.city_district,
      addr.residential,
      addr.village,
    ].filter(Boolean);
    const detectedArea = areaParts[0] || addr.road || '';
    const rawCity =
      addr.city ||
      addr.town ||
      addr.municipality ||
      addr.state_district ||
      addr.county ||
      '';
    const matchedCity = matchKnownCity(rawCity) || matchKnownCity(detectedArea) || matchKnownCity(data?.display_name || '');
    return {
      area: detectedArea,
      rawCity,
      matchedCity,
      displayName: data?.display_name || '',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchLocations(query) {
  const q = (query || '').trim();
  if (q.length < 3) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      q
    )}&countrycodes=in&limit=5&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data || []).map((item) => {
      const addr = item.address || {};
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      const areaParts = [
        addr.suburb,
        addr.neighbourhood,
        addr.quarter,
        addr.village,
        addr.town,
        addr.road,
      ].filter(Boolean);
      const rawCity =
        addr.city || addr.town || addr.state_district || addr.county || '';
      const matched =
        matchKnownCity(rawCity) ||
        matchKnownCity(areaParts[0] || '') ||
        matchKnownCity(item.display_name || '') ||
        findNearestCity(lat, lng).name;
      const label = item.display_name
        .split(',')
        .slice(0, 3)
        .map((s) => s.trim())
        .join(', ');
      return {
        key: `${item.place_id || `${lat}-${lng}`}`,
        label,
        area: areaParts[0] || rawCity || q,
        city: matched,
        rawCity,
        coords: { lat, lng },
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function readStoredCoords() {
  try {
    const raw = localStorage.getItem('shopnest_coords');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.lat === 'number' &&
      typeof parsed.lng === 'number' &&
      Number.isFinite(parsed.lat) &&
      Number.isFinite(parsed.lng)
    ) {
      return { lat: parsed.lat, lng: parsed.lng };
    }
  } catch {
    return null;
  }
  return null;
}

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [city, setCityState] = useState(() => localStorage.getItem('shopnest_city') || 'Coimbatore');
  const [area, setAreaState] = useState(() => localStorage.getItem('shopnest_area') || '');
  const [coords, setCoordsState] = useState(() => readStoredCoords());
  const [accuracy, setAccuracyState] = useState(() => {
    const v = Number(localStorage.getItem('shopnest_loc_accuracy'));
    return Number.isFinite(v) && v > 0 ? v : null;
  });
  const [source, setSourceState] = useState(() => localStorage.getItem('shopnest_loc_source') || 'manual');
  const [modalOpen, setModalOpen] = useState(false);

  const setLocation = useCallback((newCity, newArea = '', meta = {}) => {
    const cleanCity = (newCity || 'Coimbatore').trim();
    const cleanArea = (newArea || '').trim();
    const nextCoords = meta.coords === undefined ? null : meta.coords;
    const nextAccuracy = meta.accuracy ?? null;
    const nextSource = meta.source || (nextCoords ? 'gps' : 'manual');

    setCityState(cleanCity);
    setAreaState(cleanArea);
    setCoordsState(nextCoords);
    setAccuracyState(nextAccuracy);
    setSourceState(nextSource);

    localStorage.setItem('shopnest_city', cleanCity);
    localStorage.setItem('shopnest_area', cleanArea);
    localStorage.setItem('shopnest_loc_source', nextSource);
    if (nextCoords) {
      localStorage.setItem('shopnest_coords', JSON.stringify(nextCoords));
    } else {
      localStorage.removeItem('shopnest_coords');
    }
    if (nextAccuracy) {
      localStorage.setItem('shopnest_loc_accuracy', String(nextAccuracy));
    } else {
      localStorage.removeItem('shopnest_loc_accuracy');
    }
  }, []);

  const locationQueryParams = useMemo(() => {
    const params = new URLSearchParams();
    params.set('user_city', city || 'Coimbatore');
    if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
      params.set('user_lat', coords.lat.toFixed(5));
      params.set('user_lng', coords.lng.toFixed(5));
    }
    return params;
  }, [city, coords]);

  return (
    <LocationContext.Provider
      value={{
        city,
        area,
        coords,
        accuracy,
        source,
        setLocation,
        locationQueryParams,
        modalOpen,
        setModalOpen,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationCity() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationCity must be used inside LocationProvider');
  return ctx;
}
