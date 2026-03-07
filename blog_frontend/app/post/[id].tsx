import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPost, likePost, bookmarkPost, getComments, addComment, followUser, deletePost } from '../../src/api/posts';
import { MEDIA_URL } from '../../src/api/client';
import { useAuth } from '../../src/context/AuthContext';
import COLORS from '../../src/constants/colors';

function timeAgo(dateStr: string) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins   = Math.floor(diffMs / 60000);
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function PostDetailScreen() {
  const { id }   = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router   = useRouter();

  const [post,       setPost]       = useState<any>(null);
  const [comments,   setComments]   = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading,    setLoading]    = useState(true);
  const [sending,    setSending]    = useState(false);
  const [liked,      setLiked]      = useState(false);
  const [likeCount,  setLikeCount]  = useState(0);
  const [saved,      setSaved]      = useState(false);
  const [followed,   setFollowed]   = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [postData, commentsData] = await Promise.all([
          getPost(id),
          getComments(id),
        ]);
        setPost(postData);
        // Set initial liked/bookmarked state from server
        setLiked(postData.is_liked ?? false);
        setLikeCount(postData.likes_count ?? 0);
        setSaved(postData.is_bookmarked ?? false);
        setComments(Array.isArray(commentsData) ? commentsData : commentsData.results ?? []);
      } catch {
        Alert.alert('Error', 'Could not load article.');
        router.back();
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleLike() {
    // Optimistic toggle
    setLiked(v => !v);
    setLikeCount(v => v + (liked ? -1 : 1));
    try {
      const res = await likePost(id);
      setLiked(res.liked);
      setLikeCount(res.likes_count);
    } catch (_) {
      setLiked(v => !v);
      setLikeCount(v => v + (liked ? 1 : -1));
    }
  }

  async function handleBookmark() {
    setSaved(v => !v);
    try {
      await bookmarkPost(id);
    } catch (_) {
      setSaved(v => !v);
    }
  }

  async function handleFollow() {
    if (!post?.author_id) return;
    try {
      const res = await followUser(post.author_id);
      setFollowed(res.following);
    } catch (_) {}
  }

  function handleMoreOptions() {
    Alert.alert('Post Options', undefined, [
      {
        text: 'Edit Post',
        onPress: () => router.push(`/post/edit/${id}`),
      },
      {
        text: 'Delete Post',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                try {
                  await deletePost(id);
                  router.back();
                } catch {
                  Alert.alert('Error', 'Could not delete post.');
                }
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function handleComment() {
    if (!newComment.trim()) return;
    setSending(true);
    try {
      const created = await addComment(id, newComment.trim());
      setComments(prev => [created, ...prev]);
      setNewComment('');
    } catch {
      Alert.alert('Error', 'Could not post comment.');
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) return null;

  const imageUri = post.image
    ? { uri: post.image.startsWith('http') ? post.image : MEDIA_URL + post.image }
    : null;
  const isAuthor = post.author_name === user;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={COLORS.black} />
          </TouchableOpacity>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleBookmark} style={styles.iconBtn}>
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={saved ? COLORS.primary : COLORS.black}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLike} style={styles.iconBtn}>
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={22}
                color={liked ? COLORS.red : COLORS.black}
              />
            </TouchableOpacity>
            {isAuthor && (
              <TouchableOpacity onPress={handleMoreOptions} style={styles.iconBtn}>
                <Ionicons name="ellipsis-vertical" size={22} color={COLORS.black} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {imageUri && <Image source={imageUri} style={styles.coverImage} />}

          <View style={styles.content}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ARTICLE</Text>
            </View>

            <Text style={styles.title}>{post.title}</Text>

            {/* Author + Follow */}
            <View style={styles.authorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(post.author_name || 'U')[0].toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.authorName}>{post.author_name || 'Unknown'}</Text>
                <Text style={styles.time}>{timeAgo(post.created_at)}</Text>
              </View>
              {!isAuthor && (
                <TouchableOpacity
                  style={[styles.followBtn, followed && styles.followingBtn]}
                  onPress={handleFollow}
                >
                  <Text style={[styles.followText, followed && styles.followingText]}>
                    {followed ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <Ionicons name="heart-outline" size={16} color={COLORS.gray} />
              <Text style={styles.statText}>{likeCount} likes</Text>
              <Ionicons name="chatbubble-outline" size={16} color={COLORS.gray} style={{ marginLeft: 12 }} />
              <Text style={styles.statText}>{comments.length} comments</Text>
            </View>

            <View style={styles.divider} />

            {/* Body */}
            <Text style={styles.bodyText}>{post.content || post.body || ''}</Text>

            <View style={styles.divider} />

            {/* Comments section */}
            <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>

            {/* Add comment */}
            <View style={styles.commentInput}>
              <TextInput
                style={styles.inputField}
                placeholder="Write a comment"
                placeholderTextColor={COLORS.lightGray}
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendBtn, !newComment.trim() && { opacity: 0.4 }]}
                onPress={handleComment}
                disabled={sending || !newComment.trim()}
              >
                {sending
                  ? <ActivityIndicator color={COLORS.white} size="small" />
                  : <Ionicons name="send" size={16} color={COLORS.white} />
                }
              </TouchableOpacity>
            </View>

            {/* Comment list */}
            {comments.map((comment: any) => (
              <View key={comment.id} style={styles.commentCard}>
                <View style={styles.commentAvatar}>
                  <Text style={styles.avatarText}>
                    {(comment.author_name || 'U')[0].toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.commentAuthor}>{comment.author_name || 'User'}</Text>
                  <Text style={styles.commentText}>{comment.content}</Text>
                  <Text style={styles.commentTime}>{timeAgo(comment.created_at)}</Text>
                </View>
              </View>
            ))}

            <View style={{ height: 32 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.white },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'space-between' },
  backBtn:       { padding: 4 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn:       { padding: 8, borderRadius: 20, backgroundColor: COLORS.surface },
  coverImage:    { width: '100%', height: 240, backgroundColor: COLORS.border },
  content:       { padding: 20 },
  badge:         { alignSelf: 'flex-start', backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 12 },
  badgeText:     { fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 0.8 },
  title:         { fontSize: 24, fontWeight: '800', color: COLORS.black, lineHeight: 32, marginBottom: 16 },
  authorRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  avatar:        { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText:    { fontSize: 16, fontWeight: '700', color: COLORS.white },
  authorName:    { fontSize: 14, fontWeight: '700', color: COLORS.black },
  time:          { fontSize: 12, color: COLORS.gray },
  followBtn:     { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.black },
  followingBtn:  { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  followText:    { fontSize: 13, fontWeight: '700', color: COLORS.white },
  followingText: { color: COLORS.gray },
  statsRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statText:      { fontSize: 13, color: COLORS.gray, marginLeft: 4 },
  divider:       { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  bodyText:      { fontSize: 16, color: COLORS.black, lineHeight: 28 },
  commentsTitle: { fontSize: 17, fontWeight: '700', color: COLORS.black, marginBottom: 12 },
  commentInput:  { flexDirection: 'row', gap: 10, alignItems: 'flex-end', marginBottom: 16 },
  inputField:    { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.black, backgroundColor: COLORS.surface, maxHeight: 100 },
  sendBtn:       { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  commentCard:   { flexDirection: 'row', gap: 10, marginBottom: 14 },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: COLORS.black },
  commentText:   { fontSize: 14, color: COLORS.black, lineHeight: 20, marginTop: 2 },
  commentTime:   { fontSize: 11, color: COLORS.lightGray, marginTop: 3 },
});