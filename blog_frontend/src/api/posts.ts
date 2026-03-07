import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest, BASE_URL } from './client';

// ── Posts ─────────────────────────────────────────────────────────────────────
export const getPosts     = ()                        => apiRequest('GET', '/posts/');
export const searchPosts  = (q: string)               => apiRequest('GET', `/posts/?search=${encodeURIComponent(q)}`);
export const getPost      = (id: number | string)     => apiRequest('GET', `/posts/${id}/`);

// ── Interactions (all toggle) ─────────────────────────────────────────────────
export const likePost     = (postId: number | string) => apiRequest('POST', '/likes/',     { post: postId });
export const bookmarkPost = (postId: number | string) => apiRequest('POST', '/bookmarks/', { post: postId });
export const followUser   = (userId: number | string) => apiRequest('POST', '/follows/',   { following: userId });

// ── Comments ──────────────────────────────────────────────────────────────────
export const getComments  = (postId: number | string) => apiRequest('GET',  `/comments/?post=${postId}`);
export const addComment   = (postId: number | string, content: string) =>
  apiRequest('POST', '/comments/', { post: postId, content });

// ── My account ────────────────────────────────────────────────────────────────
export const getMyProfile    = () => apiRequest('GET', '/me/');
export const getMyLikedPosts = () => apiRequest('GET', '/me/liked/');
export const getMyBookmarks  = () => apiRequest('GET', '/me/bookmarked/');
export const getNotifications = () => apiRequest('GET', '/me/notifications/');

// ── User search (?search=query) ───────────────────────────────────────────────
export const searchUsers = (q: string) => apiRequest('GET', `/users/?search=${encodeURIComponent(q)}`);

// ── Create post (multipart for image upload) ──────────────────────────────────
export async function createPost(formData: FormData) {
  const token = await AsyncStorage.getItem('token');
  const res = await axios.post(BASE_URL + '/posts/', formData, {
    headers: {
      Authorization:  `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
}

// ── Update post (PATCH — title + content only) ────────────────────────────────
export const updatePost = (id: number | string, data: { title: string; content: string }) =>
  apiRequest('PATCH', `/posts/${id}/`, data);

// ── Delete post ───────────────────────────────────────────────────────────────
export const deletePost = (id: number | string) => apiRequest('DELETE', `/posts/${id}/`);

// ── Update my profile (bio) ───────────────────────────────────────────────────
export const updateProfile = (data: { bio: string }) => apiRequest('PATCH', '/me/', data);
