import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPosts, getMyProfile, getMyLikedPosts, getMyBookmarks } from '../../src/api/posts';
import { useAuth } from '../../src/context/AuthContext';
import { MEDIA_URL } from '../../src/api/client';
import COLORS from '../../src/constants/colors';

const TABS = ['Posts', 'Liked', 'Saved'];

function timeAgo(dateStr: string) {
  if (!dateStr) return '';
  const hrs = Math.floor((Date.now() - new Date(dateStr).getTime()) / 3600000);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function PostMiniCard({ post, onPress }: any) {
  const imageUri = post.image
    ? { uri: post.image.startsWith('http') ? post.image : MEDIA_URL + post.image }
    : null;
  return (
    <TouchableOpacity style={styles.miniCard} onPress={onPress} activeOpacity={0.8}>
      {imageUri
        ? <Image source={imageUri} style={styles.miniImage} />
        : <View style={[styles.miniImage, { backgroundColor: COLORS.surface }]} />
      }
      <Text style={styles.miniTitle} numberOfLines={2}>{post.title}</Text>
      <View style={styles.miniMeta}>
        <Ionicons name="heart-outline" size={12} color={COLORS.gray} />
        <Text style={styles.miniMetaText}>{post.likes_count ?? 0}</Text>
        <Ionicons name="chatbubble-outline" size={12} color={COLORS.gray} style={{ marginLeft: 6 }} />
        <Text style={styles.miniMetaText}>{post.comments_count ?? 0}</Text>
        <Text style={styles.miniTime}>{timeAgo(post.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logoutUser } = useAuth();
  const router = useRouter();

  const [myPosts,    setMyPosts]    = useState<any[]>([]);
  const [likedPosts, setLikedPosts] = useState<any[]>([]);
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [profile,    setProfile]    = useState<any>(null);
  const [activeTab,  setActiveTab]  = useState('Posts');
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchAll() {
    try {
      const [profileData, allPosts, liked, saved] = await Promise.all([
        getMyProfile(),
        getPosts(),
        getMyLikedPosts(),
        getMyBookmarks(),
      ]);
      setProfile(profileData);
      const all = Array.isArray(allPosts) ? allPosts : allPosts.results ?? [];
      // My posts = posts where author_name matches my username
      setMyPosts(all.filter((p: any) => p.author_name === user));
      setLikedPosts(Array.isArray(liked) ? liked : liked.results ?? []);
      setSavedPosts(Array.isArray(saved) ? saved : saved.results ?? []);
    } catch (e: any) {
      Alert.alert('Error', 'Could not load profile.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchAll(); }, []);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchAll(); }, []);

  const displayPosts = activeTab === 'Posts' ? myPosts
                     : activeTab === 'Liked'  ? likedPosts
                     : savedPosts;

  const initial = (user || 'U')[0].toUpperCase();

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={displayPosts}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        renderItem={({ item }) => (
          <PostMiniCard post={item} onPress={() => router.push(`/post/${item.id}`)} />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>
          ) : (
            <View style={styles.center}>
              <Text style={styles.emptyText}>
                {activeTab === 'Posts' ? 'No posts yet. Write your first article!'
               : activeTab === 'Liked' ? 'No liked posts yet.'
               : 'No saved posts yet.'}
              </Text>
            </View>
          )
        }
        ListHeaderComponent={() => (
          <>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Profile</Text>
              <TouchableOpacity onPress={logoutUser} style={styles.logoutBtn}>
                <Ionicons name="log-out-outline" size={22} color={COLORS.gray} />
              </TouchableOpacity>
            </View>

            {/* Avatar + name */}
            <View style={styles.profileSection}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
              <Text style={styles.username}>{user}</Text>
              <Text style={styles.handle}>@{user?.toLowerCase()}</Text>

              {/* Stats from real API */}
              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>{profile?.posts_count ?? myPosts.length}</Text>
                  <Text style={styles.statLabel}>Posts</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>{profile?.followers_count ?? 0}</Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statNumber}>{profile?.following_count ?? 0}</Text>
                  <Text style={styles.statLabel}>Following</Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.editBtn}>
                  <Ionicons name="pencil-outline" size={16} color={COLORS.black} />
                  <Text style={styles.editText}>Edit Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareBtn}>
                  <Ionicons name="share-social-outline" size={16} color={COLORS.black} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Tabs */}
            <View style={styles.tabRow}>
              {TABS.map(tab => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, activeTab === tab && styles.activeTab]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.white },
  header:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'space-between' },
  headerTitle:    { fontSize: 22, fontWeight: '700', color: COLORS.black },
  logoutBtn:      { padding: 6 },
  profileSection: { alignItems: 'center', paddingVertical: 16 },
  avatar:         { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText:     { fontSize: 36, fontWeight: '800', color: COLORS.white },
  username:       { fontSize: 20, fontWeight: '700', color: COLORS.black },
  handle:         { fontSize: 14, color: COLORS.gray, marginTop: 2, marginBottom: 16 },
  statsRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stat:           { alignItems: 'center', paddingHorizontal: 24 },
  statNumber:     { fontSize: 20, fontWeight: '700', color: COLORS.black },
  statLabel:      { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  statDivider:    { width: 1, height: 32, backgroundColor: COLORS.border },
  actionRow:      { flexDirection: 'row', gap: 10, alignItems: 'center' },
  editBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 22, borderWidth: 1, borderColor: COLORS.border },
  editText:       { fontSize: 14, fontWeight: '600', color: COLORS.black },
  shareBtn:       { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  tabRow:         { flexDirection: 'row', borderBottomWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
  tab:            { flex: 1, paddingVertical: 12, alignItems: 'center' },
  activeTab:      { borderBottomWidth: 2, borderColor: COLORS.primary },
  tabText:        { fontSize: 14, fontWeight: '600', color: COLORS.gray },
  activeTabText:  { color: COLORS.primary },
  list:           { paddingHorizontal: 16, paddingBottom: 24 },
  miniCard:       { flex: 1, marginBottom: 12 },
  miniImage:      { width: '100%', height: 110, borderRadius: 12, backgroundColor: COLORS.border, marginBottom: 7 },
  miniTitle:      { fontSize: 13, fontWeight: '700', color: COLORS.black, lineHeight: 18 },
  miniMeta:       { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 3 },
  miniMetaText:   { fontSize: 11, color: COLORS.gray },
  miniTime:       { fontSize: 11, color: COLORS.lightGray, marginLeft: 'auto' },
  center:         { paddingTop: 40, alignItems: 'center', paddingHorizontal: 40 },
  emptyText:      { textAlign: 'center', color: COLORS.gray, fontSize: 14, lineHeight: 20 },
});
