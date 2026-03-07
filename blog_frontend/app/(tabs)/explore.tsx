import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, Image, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { searchPosts, searchUsers } from '../../src/api/posts';
import { MEDIA_URL } from '../../src/api/client';
import COLORS from '../../src/constants/colors';


const TABS = ['Users', 'Blogs'];

export default function SearchScreen() {
  const router = useRouter();
  const [query,     setQuery]     = useState('');
  const [activeTab, setActiveTab] = useState('Blogs');
  const [results,   setResults]   = useState<any[]>([]);
  const [loading,   setLoading]   = useState(false);

  async function doSearch(text: string) {
    setQuery(text);
    if (!text.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const data = activeTab === 'Blogs'
        ? await searchPosts(text)
        : await searchUsers(text);
      setResults(Array.isArray(data) ? data : data.results ?? []);
    } catch (_) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function switchTab(tab: string) {
    setActiveTab(tab);
    setResults([]);
    setQuery('');
  }

  function PostItem({ item }: any) {
    const imageUri = item.image
      ? { uri: item.image.startsWith('http') ? item.image : MEDIA_URL + item.image }
      : null;
    return (
      <TouchableOpacity
        style={styles.postRow}
        onPress={() => router.push(`/post/${item.id}`)}
        activeOpacity={0.8}
      >
        {imageUri
          ? <Image source={imageUri} style={styles.thumb} />
          : <View style={[styles.thumb, styles.thumbFallback]} />
        }
        <View style={styles.postInfo}>
          <Text style={styles.postTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.postAuthor}>by {item.author_name || 'Unknown'}</Text>
          <View style={styles.postMeta}>
            <Ionicons name="heart-outline" size={13} color={COLORS.gray} />
            <Text style={styles.metaText}>{item.likes_count ?? 0}</Text>
            <Ionicons name="chatbubble-outline" size={13} color={COLORS.gray} style={{ marginLeft: 8 }} />
            <Text style={styles.metaText}>{item.comments_count ?? 0}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  function UserItem({ item }: any) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userAvatar}>
          <Text style={styles.avatarText}>{(item.username || 'U')[0].toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName}>{item.username}</Text>
          {item.bio ? <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Search input */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder={activeTab === 'Blogs' ? 'Search articles…' : 'Search users…'}
          placeholderTextColor={COLORS.lightGray}
          value={query}
          onChangeText={doSearch}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
            <Ionicons name="close-circle" size={18} color={COLORS.lightGray} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tab switch */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => switchTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, i) => String(item.id ?? i)}
          contentContainerStyle={styles.resultList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) =>
            activeTab === 'Blogs' ? <PostItem item={item} /> : <UserItem item={item} />
          }
          ListEmptyComponent={
            query.length > 0 ? (
              <View style={styles.center}>
                <Text style={styles.emptyText}>No results found.</Text>
              </View>
            ) : (
              <View style={styles.center}>
                <Ionicons name="search-outline" size={48} color={COLORS.lightGray} />
                <Text style={styles.emptyText}>
                  {activeTab === 'Blogs' ? 'Search for articles…' : 'Search for users…'}
                </Text>
              </View>
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.white },
  searchBox:     { flexDirection: 'row', alignItems: 'center', gap: 10, margin: 16, paddingHorizontal: 14, height: 48, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border },
  searchInput:   { flex: 1, fontSize: 15, color: COLORS.black },
  tabRow:        { flexDirection: 'row', borderBottomWidth: 1, borderColor: COLORS.border, marginHorizontal: 16 },
  tab:           { flex: 1, paddingVertical: 10, alignItems: 'center' },
  activeTab:     { borderBottomWidth: 2, borderColor: COLORS.primary },
  tabText:       { fontSize: 14, fontWeight: '600', color: COLORS.gray },
  activeTabText: { color: COLORS.primary },
  resultList:    { padding: 16 },
  center:        { paddingTop: 60, alignItems: 'center' },
  emptyText:     { fontSize: 14, color: COLORS.gray, marginTop: 12 },
  postRow:       { flexDirection: 'row', gap: 12, marginBottom: 16, alignItems: 'center' },
  thumb:         { width: 72, height: 72, borderRadius: 10, backgroundColor: COLORS.border, flexShrink: 0 },
  thumbFallback: { backgroundColor: COLORS.surface },
  postInfo:      { flex: 1 },
  postTitle:     { fontSize: 14, fontWeight: '700', color: COLORS.black, lineHeight: 20, marginBottom: 2 },
  postAuthor:    { fontSize: 12, color: COLORS.gray, marginBottom: 4 },
  postMeta:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:      { fontSize: 12, color: COLORS.gray },
  userRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: COLORS.border },
  userAvatar:    { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText:    { fontSize: 18, fontWeight: '700', color: COLORS.white },
  userName:      { fontSize: 15, fontWeight: '700', color: COLORS.black },
  userBio:       { fontSize: 12, color: COLORS.gray, marginTop: 2 },
});


