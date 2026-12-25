import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export function getAccessToken() {
  return localStorage.getItem('shopnest_access') || '';
}

export function getRefreshToken() {
  return localStorage.getItem('shopnest_refresh') || '';
}

export function setTokens(access, refresh) {
  if (access) localStorage.setItem('shopnest_access', access);
  else localStorage.removeItem('shopnest_access');
  if (refresh) localStorage.setItem('shopnest_refresh', refresh);
  else if (refresh === '') localStorage.removeItem('shopnest_refresh');
}

export function clearTokens() {
  localStorage.removeItem('shopnest_access');
  localStorage.removeItem('shopnest_refresh');
}

export const http = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing = null;

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && !original?.url?.includes('/auth/login/')) {
      const refresh = getRefreshToken();
      if (refresh) {
        original._retry = true;
        try {
          if (!refreshing) {
            refreshing = axios.post(`${API_BASE}/auth/token/refresh/`, { refresh });
          }
          const { data } = await refreshing;
          refreshing = null;
          setTokens(data.access, data.refresh || refresh);
          original.headers.Authorization = `Bearer ${data.access}`;
          return http(original);
        } catch {
          refreshing = null;
          clearTokens();
        }
      }
    }
    return Promise.reject(error);
  }
);

export async function apiFetch(endpoint, { method = 'GET', body, isForm = false } = {}) {
  try {
    const config = {
      url: endpoint,
      method,
      data: body,
      headers: isForm ? { 'Content-Type': 'multipart/form-data' } : undefined,
    };
    const res = await http.request(config);
    return res.status === 204 ? null : res.data;
  } catch (err) {
    const data = err.response?.data || {};
    const msg =
      data.error ||
      data.detail ||
      (typeof data === 'object' && Object.values(data).flat()[0]) ||
      err.message ||
      'Request failed';
    const e = new Error(String(msg));
    e.status = err.response?.status;
    e.data = data;
    throw e;
  }
}

export function formatINR(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function fallbackImage(type = 'product') {
  return type === 'food' || type === 'dish' ? '/images/pizza.jpg' : '/images/headphones.jpg';
}

const LOGO_ASSETS = [
  'a2b.jpg',
  'erode-amman-mess.png',
  'sree-sabarees.png',
  'thamira.png',
  'biryanipalayam.png',
  'thalappakatti.jpg',
  'selvi-mess.png',
  'meghana-foods.png',
  'sangeetha-veg.png',
];

export function isLogoAsset(url = '') {
  return LOGO_ASSETS.some((name) => String(url).endsWith('/' + name));
}
