import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Image, ActivityIndicator,
  Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPosts, likePost, bookmarkPost } from '../../src/api/posts';
import { MEDIA_URL } from '../../src/api/client';
import { useAuth } from '../../src/context/AuthContext';
import COLORS from '../../src/constants/colors';

const CATEGORIES = ['For You', 'Trending', 'Technology', 'Design', 'Science'];

function timeAgo(dateStr: string) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins   = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs  = Math.floor(mins / 60);
  if (hrs  < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// Single card – receives the whole post object and callbacks
function PostCard({ post, onPress, onLike, onBookmark }: any) {
  const imageUri = post.image
    ? { uri: post.image.startsWith('http') ? post.image : MEDIA_URL + post.image }
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {imageUri && <Image source={imageUri} style={styles.cardImage} />}
      <View style={styles.cardBody}>
        <Text style={styles.category}>ARTICLE</Text>
        <Text style={styles.cardTitle} numberOfLines={2}>{post.title}</Text>

        {/* Author row */}
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(post.author_name || 'U')[0].toUpperCase()}
            </Text>
          </View>
          <Text style={styles.authorName}>{post.author_name || 'Unknown'}</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.time}>{timeAgo(post.created_at)}</Text>
        </View>

        {/* Action row */}
        <View style={styles.actions}>
          {/* Like — red when liked */}
          <TouchableOpacity style={styles.actionBtn} onPress={() => onLike(post.id)}>
            <Ionicons
              name={post.is_liked ? 'heart' : 'heart-outline'}
              size={18}
              color={post.is_liked ? COLORS.red : COLORS.gray}
            />
            <Text style={styles.actionText}>{post.likes_count ?? 0}</Text>
          </TouchableOpacity>

          {/* Comments (navigate to post detail) */}
          <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
            <Ionicons name="chatbubble-outline" size={18} color={COLORS.gray} />
            <Text style={styles.actionText}>{post.comments_count ?? 0}</Text>
          </TouchableOpacity>

          {/* Bookmark — filled when saved */}
          <TouchableOpacity style={styles.actionBtn} onPress={() => onBookmark(post.id)}>
            <Ionicons
              name={post.is_bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={post.is_bookmarked ? COLORS.primary : COLORS.gray}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { logoutUser } = useAuth();
  const router = useRouter();
  const [posts,      setPosts]      = useState<any[]>([]);
  const [activeTab,  setActiveTab]  = useState('For You');
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchPosts() {
    try {
      const data = await getPosts();
      setPosts(Array.isArray(data) ? data : data.results ?? []);
    } catch (e: any) {
      Alert.alert('Error', 'Could not load posts. Is the server running?');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchPosts(); }, []);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchPosts(); }, []);

  // Like toggle — update is_liked and likes_count immediately in the list
  async function handleLike(postId: number) {
    // Optimistic update
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, is_liked: !p.is_liked, likes_count: p.likes_count + (p.is_liked ? -1 : 1) }
        : p
    ));
    try {
      const res = await likePost(postId);
      // Sync with server response
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, is_liked: res.liked, likes_count: res.likes_count } : p
      ));
    } catch (_) {
      // Revert on error
      setPosts(prev => prev.map(p =>
        p.id === postId
          ? { ...p, is_liked: !p.is_liked, likes_count: p.likes_count + (p.is_liked ? -1 : 1) }
          : p
      ));
      Alert.alert('Error', 'Could not update like.');
    }
  }

  // Bookmark toggle — update is_bookmarked immediately
  async function handleBookmark(postId: number) {
    setPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, is_bookmarked: !p.is_bookmarked } : p
    ));
    try {
      await bookmarkPost(postId);
    } catch (_) {
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, is_bookmarked: !p.is_bookmarked } : p
      ));
      Alert.alert('Error', 'Could not update bookmark.');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>⚡</Text>
        </View>
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity onPress={logoutUser} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color={COLORS.gray} />
        </TouchableOpacity>
      </View>

      {/* Category chips */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={item => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.tabChip, activeTab === item && styles.activeChip]}
            onPress={() => setActiveTab(item)}
          >
            <Text style={[styles.tabText, activeTab === item && styles.activeTabText]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Posts */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() => router.push(`/post/${item.id}`)}
              onLike={handleLike}
              onBookmark={handleBookmark}
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No posts yet. Create the first one!</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.white },
  header:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  logoBox:       { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.black, justifyContent: 'center', alignItems: 'center' },
  logoIcon:      { fontSize: 18 },
  headerTitle:   { flex: 1, fontSize: 22, fontWeight: '700', color: COLORS.black, marginLeft: 10 },
  logoutBtn:     { padding: 6 },
  tabList:       { paddingHorizontal: 16, paddingBottom: 12 },
  tabChip:       { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#EDEDEE', marginRight: 8 },
  activeChip:    { backgroundColor: COLORS.black },
  tabText:       { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  activeTabText: { color: COLORS.white },
  list:          { paddingHorizontal: 16, paddingBottom: 16 },
  card:          { backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.07, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3 },
  cardImage:     { width: '100%', height: 180, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: COLORS.border },
  cardBody:      { padding: 14 },
  category:      { fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 0.5, marginBottom: 4 },
  cardTitle:     { fontSize: 17, fontWeight: '700', color: COLORS.black, lineHeight: 22, marginBottom: 10 },
  authorRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar:        { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  avatarText:    { fontSize: 12, fontWeight: '700', color: COLORS.white },
  authorName:    { fontSize: 13, fontWeight: '600', color: COLORS.black },
  dot:           { marginHorizontal: 4, color: COLORS.lightGray },
  time:          { fontSize: 12, color: COLORS.gray },
  actions:       { flexDirection: 'row', gap: 16 },
  actionBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText:    { fontSize: 13, color: COLORS.gray },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText:     { color: COLORS.gray, fontSize: 15 },
});
