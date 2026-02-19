import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function emptyNote() {
  return {
    title: '',
    content: '',
    favorite: false,
  };
}

export default function EditorScreen({ route, navigation, notes, onSave }) {
  const noteId = route.params?.noteId;
  const currentNote = useMemo(() => notes.find((item) => item.id === noteId), [noteId, notes]);
  const [form, setForm] = useState(() => currentNote || emptyNote());

  useEffect(() => {
    if (currentNote) {
      setForm(currentNote);
      return;
    }

    setForm(emptyNote());
  }, [currentNote, noteId]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(noteId, form);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.editorSafeArea}>
      <StatusBar style="dark" />
      <View style={styles.editorContainer}>
        <Text style={styles.editorTitle}>{noteId ? 'Editar nota' : 'Nueva nota'}</Text>

        <TextInput
          value={form.title}
          onChangeText={(value) => updateField('title', value)}
          placeholder="Título"
          placeholderTextColor="#8A8FA3"
          style={styles.inputTitle}
        />

        <TextInput
          value={form.content}
          onChangeText={(value) => updateField('content', value)}
          placeholder="Escribe tu nota aquí..."
          placeholderTextColor="#8A8FA3"
          style={styles.inputContent}
          multiline
          textAlignVertical="top"
        />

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
    backgroundColor: '#F4F7FF',
  },
  editorContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F4F7FF',
  },
  editorTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1D2746',
    marginBottom: 14,
  },
  inputTitle: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#20263A',
    borderWidth: 1,
    borderColor: '#D4DBEC',
    marginBottom: 12,
  },
  inputContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#20263A',
    borderWidth: 1,
    borderColor: '#D4DBEC',
    minHeight: 250,
  },
  favoriteRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favoriteRowLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2A3352',
  },
  saveButton: {
    marginTop: 22,
    backgroundColor: '#1D2746',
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
