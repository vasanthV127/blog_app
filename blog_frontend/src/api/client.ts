import axios from 'axios';

import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Change this to your computer's IP when using Expo Go on a real phone ─────
// Android Emulator  → http://10.0.2.2:8000
// Real phone (WiFi) → http://192.168.x.x:8000  (your PC's local IP)
export const BASE_URL  = 'http://192.168.0.196:8000/api';
export const MEDIA_URL = 'http://192.168.0.196:8000/';   // for images

// ─── Helper: makes any API request with the saved token attached ───────────────
export async function apiRequest(method: string, path: string, body: object | null = null) {
  const token = await AsyncStorage.getItem('token');

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await axios({ method, url: BASE_URL + path, data: body, headers });
  return response.data;
}
