import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, SafeAreaView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import * as ImagePicker from 'expo-image-picker';
import type { AppDispatch } from '../../src/redux/store';
import { createPost } from '../../src/redux/slices/feedSlice';
import { apiv2 } from '../../src/services/api';
import { colors, shadow, radius, sp, common } from '../../src/theme';

const VISIBILITY = ['public', 'group', 'private'];

export default function CreatePostScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImages(prev => [...prev, ...result.assets].slice(0, 10));
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const img of images) {
      const formData = new FormData();
      const filename = img.uri.split('/').pop() || 'photo.jpg';
      const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
      const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      formData.append('file', { uri: img.uri, name: filename, type: mimeType } as any);
      const response = await apiv2.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      urls.push(response.data.url);
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (!caption.trim() && images.length === 0) return;
    setSubmitting(true);
    setError('');
    try {
      let mediaUrls: string[] = [];
      if (images.length > 0) {
        mediaUrls = await uploadImages();
      }
      await dispatch(createPost({
        caption: caption || undefined,
        media: mediaUrls.map(url => ({ url, type: 'image' })),
        visibility,
        location: location || undefined,
      })).unwrap();
      router.back();
    } catch (e: any) {
      setError(typeof e === 'string' ? e : 'Failed to create post');
    }
    setSubmitting(false);
  };

  const canPost = caption.trim().length > 0 || images.length > 0;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.cancel}>Cancel</Text></TouchableOpacity>
        <Text style={s.title}>New Post</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={submitting || !canPost}>
          {submitting ? <ActivityIndicator color={colors.primary} /> : <Text style={[s.postBtn, !canPost && { opacity: 0.3 }]}>Post</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled">
        <TextInput style={s.textArea} value={caption} onChangeText={setCaption} placeholder="What's on your mind?" multiline placeholderTextColor={colors.textLight} />

        {/* Image picker */}
        <View style={s.imageSection}>
          <TouchableOpacity style={s.addImageBtn} onPress={pickImages} activeOpacity={0.7}>
            <Text style={s.addImageIcon}>🖼️</Text>
            <Text style={s.addImageText}>{images.length > 0 ? 'Add more' : 'Add Photos'}</Text>
          </TouchableOpacity>

          {images.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.imageScroll}>
              <View style={s.imageRow}>
                {images.map((img, i) => (
                  <View key={i} style={s.imageThumbWrap}>
                    <Image source={{ uri: img.uri }} style={s.imageThumb} />
                    <TouchableOpacity style={s.removeBtn} onPress={() => removeImage(i)}>
                      <Text style={s.removeBtnText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>

        <Text style={s.label}>Location (optional)</Text>
        <TextInput style={common.input} value={location} onChangeText={setLocation} placeholder="Add location..." placeholderTextColor={colors.textLight} />

        <Text style={s.label}>Visibility</Text>
        <View style={s.visRow}>
          {VISIBILITY.map(v => (
            <TouchableOpacity key={v} style={[s.visBtn, visibility === v && s.visBtnActive]} onPress={() => setVisibility(v)}>
              <Text style={[s.visText, visibility === v && s.visTextActive]}>{v.charAt(0).toUpperCase() + v.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View> : null}

        {submitting && images.length > 0 && (
          <View style={s.uploadProgress}>
            <ActivityIndicator color={colors.primary} />
            <Text style={s.uploadText}>Uploading {images.length} photo{images.length > 1 ? 's' : ''}...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: sp.xl, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  cancel: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  postBtn: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  form: { padding: sp.xl, gap: sp.lg },
  textArea: { fontSize: 16, color: colors.text, minHeight: 100, textAlignVertical: 'top', lineHeight: 24 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },

  // Image section
  imageSection: { gap: sp.md },
  addImageBtn: { flexDirection: 'row', alignItems: 'center', gap: sp.sm, backgroundColor: colors.primaryLight, paddingHorizontal: sp.lg, paddingVertical: sp.md, borderRadius: radius.md, alignSelf: 'flex-start' },
  addImageIcon: { fontSize: 18 },
  addImageText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  imageScroll: { marginTop: sp.sm },
  imageRow: { flexDirection: 'row', gap: sp.sm },
  imageThumbWrap: { position: 'relative' },
  imageThumb: { width: 80, height: 80, borderRadius: radius.sm, backgroundColor: colors.border },
  removeBtn: { position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center', ...shadow.sm },
  removeBtnText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  // Visibility
  visRow: { flexDirection: 'row', gap: sp.sm },
  visBtn: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  visBtnActive: { backgroundColor: colors.primary, ...shadow.pink },
  visText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  visTextActive: { color: '#FFF' },

  // Error
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: radius.md, padding: sp.md },
  errorText: { color: colors.danger, fontSize: 13, fontWeight: '500' },

  // Upload progress
  uploadProgress: { flexDirection: 'row', alignItems: 'center', gap: sp.sm, justifyContent: 'center', paddingVertical: sp.md },
  uploadText: { fontSize: 13, color: colors.textMuted },
});
