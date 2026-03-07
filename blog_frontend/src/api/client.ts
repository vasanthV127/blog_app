import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { triggerAuthFailure } from './authEvents';

// ── Change this to your computer’s IP when using Expo Go on a real phone ──────
export const BASE_URL  = 'http://192.168.0.196:8000/api';
export const MEDIA_URL = 'http://192.168.0.196:8000/';   // for images

// ── Automatic token refresh on 401 ────────────────────────────────────────────────
let isRefreshing = false;
let pendingQueue: Array<{ resolve: (t: string) => void; reject: (e: any) => void }> = [];

function drainQueue(error: any, token: string | null) {
  pendingQueue.forEach(p => (error ? p.reject(error) : p.resolve(token!)));
  pendingQueue = [];
}

axios.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config;
    // Only handle 401s that haven’t already been retried
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    // Don’t intercept the token endpoints themselves (avoid infinite loop)
    if ((original.url as string)?.includes('/token/')) {
      return Promise.reject(error);
    }

    original._retry = true;

    // If a refresh is already in flight, queue this request
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) =>
        pendingQueue.push({ resolve, reject })
      ).then(token => {
        original.headers['Authorization'] = `Bearer ${token}`;
        return axios(original);
      });
    }

    isRefreshing = true;
    try {
      const refresh = await AsyncStorage.getItem('refresh');
      if (!refresh) throw new Error('no_refresh_token');

      const res      = await axios.post(BASE_URL + '/token/refresh/', { refresh });
      const newToken = res.data.access;
      await AsyncStorage.setItem('token', newToken);

      drainQueue(null, newToken);
      original.headers['Authorization'] = `Bearer ${newToken}`;
      return axios(original);             // retry the original request
    } catch (err) {
      drainQueue(err, null);
      // Both tokens are dead — erase credentials and send user to login
      await AsyncStorage.multiRemove(['token', 'refresh', 'username']);
      triggerAuthFailure();
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

// ── Helper: makes any API request with the saved token attached ──────────────────
export async function apiRequest(method: string, path: string, body: object | null = null) {
  const token = await AsyncStorage.getItem('token');

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await axios({ method, url: BASE_URL + path, data: body, headers });
  return response.data;
}
