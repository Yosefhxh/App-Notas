import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, NativeModules, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function emptyNote() {
  return {
    title: '',
    content: '',
    imageUrl: '',
    favorite: false,
  };
}

function escapeHtml(value) {
  return (value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function normalizeToHtml(value) {
  const raw = (value || '').trim();
  if (!raw) {
    return '<p></p>';
  }

  const hasHtml = /<[^>]+>/.test(raw);
  if (hasHtml) {
    return raw;
  }

  return raw
    .split('\n')
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

function extractImageFromHtml(html) {
  const match = (html || '').match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || '';
}

export default function EditorScreen({ route, navigation, notes, onSave }) {
  const noteId = route.params?.noteId;
  const currentNote = useMemo(() => notes.find((item) => item.id === noteId), [noteId, notes]);
  const [form, setForm] = useState(() => currentNote || emptyNote());
  const [editorKey, setEditorKey] = useState(() => `editor-${noteId || 'new'}`);
  const richTextRef = useRef(null);
  const richEditorLib = useMemo(() => {
    const hasWebViewModule = Boolean(NativeModules?.RNCWebViewModule || NativeModules?.RNCWebView);

    if (!hasWebViewModule) {
      return null;
    }

    try {
      return require('react-native-pell-rich-editor');
    } catch (error) {
      return null;
    }
  }, []);
  const RichEditor = richEditorLib?.RichEditor;
  const canUseRichEditor = Boolean(RichEditor);
  const previewImageUri = form.imageUrl?.trim() || '';

  useEffect(() => {
    if (currentNote) {
      setForm(currentNote);
      setEditorKey(`editor-${currentNote.id}-${currentNote.updatedAt || 'now'}`);
      return;
    }

    setForm(emptyNote());
    setEditorKey(`editor-${noteId || 'new'}-${Date.now()}`);
  }, [currentNote, noteId]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const normalizedContent = normalizeToHtml(form.content);
    const firstImage = extractImageFromHtml(normalizedContent);

    onSave(noteId, {
      ...form,
      content: normalizedContent,
      imageUrl: firstImage || form.imageUrl || '',
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.editorSafeArea}>
      <StatusBar style="dark" />
      <View style={styles.editorContainer}>
        <Text style={styles.editorTitle}>{noteId ? 'Editar nota' : 'Nueva nota'}</Text>

        <View style={styles.noteSurface}>
          <TextInput
            value={form.title}
            onChangeText={(value) => updateField('title', value)}
            placeholder="Título"
            placeholderTextColor="#9AA1B6"
            style={styles.inputTitle}
          />

          {canUseRichEditor ? (
            <View style={styles.editorWrap}>
              <RichEditor
                ref={richTextRef}
                key={editorKey}
                initialContentHTML={normalizeToHtml(form.content)}
                editorStyle={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E2334',
                  placeholderColor: '#9AA1B6',
                  contentCSSText:
                    'font-size: 18px; min-height: 260px; line-height: 1.55; color: #1E2334; font-family: -apple-system, Helvetica, Arial;',
                }}
                placeholder="Empieza a escribir..."
                style={styles.richEditor}
                onChange={(html) => updateField('content', html)}
                useContainer={false}
              />
            </View>
          ) : (
            <TextInput
              value={form.content}
              onChangeText={(value) => updateField('content', value)}
              placeholder="Empieza a escribir..."
              placeholderTextColor="#9AA1B6"
              style={styles.inputContentFallback}
              multiline
              textAlignVertical="top"
            />
          )}

          {previewImageUri ? (
            <Image source={{ uri: previewImageUri }} style={styles.imagePreview} resizeMode="cover" />
          ) : null}
        </View>

        <View style={styles.favoriteRow}>
          <Text style={styles.favoriteRowLabel}>Marcar como favorita</Text>
          <Switch
            value={form.favorite}
            onValueChange={(value) => updateField('favorite', value)}
          />
        </View>

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Guardar nota</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  editorSafeArea: {
    flex: 1,
    backgroundColor: '#F4F6FB',
  },
  editorContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F4F6FB',
  },
  editorTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A2138',
    marginBottom: 14,
  },
  inputTitle: {
    backgroundColor: '#FFFFFF',
    borderRadius: 0,
    paddingHorizontal: 0,
    paddingVertical: 2,
    fontSize: 34,
    fontWeight: '700',
    color: '#1B2133',
    borderWidth: 0,
    marginBottom: 6,
  },
  noteSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  editorWrap: {
    marginTop: 2,
    borderRadius: 0,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    minHeight: 280,
  },
  richEditor: {
    minHeight: 280,
    paddingHorizontal: 0,
  },
  imagePreview: {
    marginTop: 10,
    width: '100%',
    height: 180,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ECEEF5',
    backgroundColor: '#E8ECF6',
  },
  inputContentFallback: {
    backgroundColor: '#FFFFFF',
    borderRadius: 0,
    paddingHorizontal: 0,
    paddingVertical: 2,
    fontSize: 18,
    color: '#1E2334',
    borderWidth: 0,
    minHeight: 280,
  },
  favoriteRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favoriteRowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4F5874',
  },
  saveButton: {
    marginTop: 22,
    backgroundColor: '#1E2B52',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
});
