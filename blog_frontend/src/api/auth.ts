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
