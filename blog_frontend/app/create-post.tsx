import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Image, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { createPost } from '../src/api/posts';
import COLORS from '../src/constants/colors';

export default function CreatePostScreen() {
  const router = useRouter();
  const [title,   setTitle]   = useState('');
  const [body,    setBody]    = useState('');
  const [tags,    setTags]    = useState('');
  const [image,   setImage]   = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setImage(result.assets[0]);
    }
  }

  async function handlePublish() {
    if (!title.trim()) return Alert.alert('Required', 'Please add a title.');
    if (!body.trim())  return Alert.alert('Required', 'Please add some content.');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('content', body.trim());
      if (tags.trim()) formData.append('tags', tags.trim());

      if (image) {
        const uri      = image.uri;
        const filename = uri.split('/').pop() ?? 'photo.jpg';
        const match    = /\.(\w+)$/.exec(filename);
        const mimeType = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';
        (formData as any).append('image', { uri, name: filename, type: mimeType });
      }

      await createPost(formData);
      Alert.alert('Published!', 'Your post is live.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      const d   = err?.response?.data;
      const msg = d?.title?.[0] || d?.content?.[0] || d?.detail || 'Could not publish post.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={COLORS.black} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Article</Text>
          <TouchableOpacity style={styles.publishBtn} onPress={handlePublish} disabled={loading}>
            {loading
              ? <ActivityIndicator color={COLORS.white} size="small" />
              : <Text style={styles.publishText}>Publish</Text>
            }
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage} activeOpacity={0.8}>
            {image ? (
              <>
                <Image source={{ uri: image.uri }} style={styles.coverImage} />
                <View style={styles.changeOverlay}>
                  <Ionicons name="camera-outline" size={20} color={COLORS.white} />
                  <Text style={styles.changeText}>Change</Text>
                </View>
              </>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={32} color={COLORS.lightGray} />
                <Text style={styles.placeholderText}>Add cover image</Text>
                <Text style={styles.placeholderSub}>Tap to upload (16:9 recommended)</Text>
              </View>
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.titleInput}
            placeholder="Article title…"
            placeholderTextColor={COLORS.lightGray}
            value={title}
            onChangeText={setTitle}
            multiline
            maxLength={200}
          />

          <TextInput
            style={styles.bodyInput}
            placeholder="Write your article here…"
            placeholderTextColor={COLORS.lightGray}
            value={body}
            onChangeText={setBody}
            multiline
            textAlignVertical="top"
          />

          <View style={styles.tagsSection}>
            <Ionicons name="pricetag-outline" size={16} color={COLORS.gray} />
            <TextInput
              style={styles.tagsInput}
              placeholder="Add tags (e.g. react, design, tech)"
              placeholderTextColor={COLORS.lightGray}
              value={tags}
              onChangeText={setTags}
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.wordCount}>{wordCount} words</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: COLORS.white },
  header:           { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: COLORS.border },
  backBtn:          { padding: 4 },
  headerTitle:      { flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.black, marginLeft: 8 },
  publishBtn:       { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, minWidth: 80, alignItems: 'center' },
  publishText:      { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  body:             { padding: 16, paddingBottom: 40 },
  imagePicker:      { width: '100%', height: 200, borderRadius: 16, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: COLORS.border },
  coverImage:       { width: '100%', height: '100%' },
  changeOverlay:    { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.4)', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 8, gap: 6 },
  changeText:       { color: COLORS.white, fontWeight: '600', fontSize: 13 },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surface, gap: 6 },
  placeholderText:  { fontSize: 15, fontWeight: '600', color: COLORS.gray },
  placeholderSub:   { fontSize: 12, color: COLORS.lightGray },
  titleInput:       { fontSize: 22, fontWeight: '700', color: COLORS.black, marginBottom: 16, lineHeight: 30 },
  bodyInput:        { fontSize: 16, color: COLORS.black, lineHeight: 26, minHeight: 200, marginBottom: 16 },
  tagsSection:      { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: COLORS.border, paddingTop: 12, gap: 8 },
  tagsInput:        { flex: 1, fontSize: 14, color: COLORS.black },
  wordCount:        { marginTop: 12, fontSize: 12, color: COLORS.lightGray, textAlign: 'right' },
});
