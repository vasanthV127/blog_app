import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getNotifications } from '../../src/api/posts';
import COLORS from '../../src/constants/colors';

const ICON_MAP: Record<string, { name: any; color: string }> = {
  follow:   { name: 'person-add-outline', color: COLORS.primary },
  like:     { name: 'heart-outline',      color: COLORS.red     },
  comment:  { name: 'chatbubble-outline', color: COLORS.black   },
  bookmark: { name: 'bookmark-outline',   color: '#F59E0B'      },
};

function timeAgo(iso: string) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins   = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function NotifCard({ item }: { item: any }) {
  const icon = ICON_MAP[item.type] || ICON_MAP.like;
  return (
    <View style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: icon.color + '1A' }]}>
        <Ionicons name={icon.name} size={20} color={icon.color} />
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{timeAgo(item.time)}</Text>
      </View>
    </View>
  );
}

export default function NotificationsScreen() {
  const [items,      setItems]      = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchNotifications() {
    try {
      const data = await getNotifications();
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      Alert.alert('Error', 'Could not load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchNotifications(); }, []);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchNotifications(); }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Notifications</Text>
      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        renderItem={({ item }) => <NotifCard item={item} />}
        ListEmptyComponent={
          <View style={styles.center}>
            <Ionicons name="notifications-off-outline" size={48} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No notifications yet.</Text>
            <Text style={styles.emptySubText}>Activity on your posts will appear here.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: COLORS.white },
  title:        { fontSize: 22, fontWeight: '700', color: COLORS.black, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  list:         { paddingHorizontal: 16, paddingBottom: 24 },
  card:         { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: COLORS.border },
  iconCircle:   { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  cardBody:     { flex: 1 },
  message:      { fontSize: 14, color: COLORS.black, lineHeight: 20 },
  time:         { fontSize: 12, color: COLORS.lightGray, marginTop: 3 },
  center:       { flex: 1, paddingTop: 80, alignItems: 'center' },
  emptyText:    { fontSize: 16, fontWeight: '600', color: COLORS.gray, marginTop: 12 },
  emptySubText: { fontSize: 13, color: COLORS.lightGray, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },
});
