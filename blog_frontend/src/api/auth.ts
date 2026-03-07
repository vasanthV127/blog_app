import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from './client';

// ─── Register a new account ───────────────────────────────────────────────────
export async function register(username: string, email: string, password: string, bio: string) {
  const res = await axios.post(BASE_URL + '/register/', { username, email, password, bio });
  return res.data;
}

// ─── Login and save JWT token ─────────────────────────────────────────────────
export async function login(username: string, password: string) {
  const res = await axios.post(BASE_URL + '/token/', { username, password });
  await AsyncStorage.setItem('token', res.data.access);
  await AsyncStorage.setItem('refresh', res.data.refresh);
  await AsyncStorage.setItem('username', username);
  return res.data;
}

// ─── Logout – clear saved data ────────────────────────────────────────────────
export async function logout() {
  await AsyncStorage.multiRemove(['token', 'refresh', 'username']);
}

// ─── Check if user is already logged in ──────────────────────────────────────
export async function getSavedUsername(): Promise<string | null> {
  return AsyncStorage.getItem('username');
}

// Silently exchange the refresh token for a new access token
export async function refreshAccessToken(): Promise<string | null> {
  const refresh = await AsyncStorage.getItem('refresh');
  if (!refresh) return null;
  try {
    const res = await axios.post(BASE_URL + '/token/refresh/', { refresh });
    await AsyncStorage.setItem('token', res.data.access);
    return res.data.access;
  } catch {
    // Refresh token is also expired - wipe everything
    await AsyncStorage.multiRemove(['token', 'refresh', 'username']);
    return null;
  }
}

// Called on app start: validates tokens and refreshes the access token if needed.
// Returns the username if the session is (or can be made) valid, null otherwise.
export async function validateSession(): Promise<string | null> {
  const [[, username], [, token], [, refresh]] =
    await AsyncStorage.multiGet(['username', 'token', 'refresh']);

  if (!username) return null;      // never logged in
  if (token)    return username;   // access token present, good to go
  if (refresh) {
    // Access token gone but refresh token exists - silently get a new one
    const newToken = await refreshAccessToken();
    return newToken ? username : null;
  }
  return null;                     // all tokens gone, must log in again
}
