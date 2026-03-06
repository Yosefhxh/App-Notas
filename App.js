import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import EditorScreen from './screens/EditorScreen';
import HomeScreen from './screens/HomeScreen';
import { CARD_COLORS, STORAGE_KEY } from './utils/constants';

const Stack = createNativeStackNavigator();

export default function App() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setNotes(JSON.parse(raw));
        }
      } catch (error) {
        console.log('No se pudieron cargar las notas', error);
      }
    };

    loadNotes();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes)).catch((error) => {
      console.log('No se pudieron guardar las notas', error);
    });
  }, [notes]);

  const handleSave = useCallback((noteId, form) => {
    const now = new Date().toISOString();

    setNotes((prev) => {
      if (noteId) {
        return prev.map((item) =>
          item.id === noteId
            ? {
                ...item,
                title: form.title.trim(),
                content: form.content.trim(),
                imageUrl: form.imageUrl?.trim() || '',
                favorite: Boolean(form.favorite),
                updatedAt: now,
              }
            : item
        );
      }

      const newNote = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: form.title.trim(),
        content: form.content.trim(),
        imageUrl: form.imageUrl?.trim() || '',
        favorite: Boolean(form.favorite),
        color: CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)],
        createdAt: now,
        updatedAt: now,
      };

      return [newNote, ...prev];
    });
  }, []);

  const handleDelete = useCallback((noteId) => {
    setNotes((prev) => prev.filter((item) => item.id !== noteId));
  }, []);

  const handleToggleFavorite = useCallback((noteId) => {
    const now = new Date().toISOString();

    setNotes((prev) =>
      prev.map((item) =>
        item.id === noteId ? { ...item, favorite: !item.favorite, updatedAt: now } : item
      )
    );
  }, []);

  const handleReorder = useCallback((orderedIds) => {
    setNotes((prev) => {
      if (!orderedIds?.length) {
        return prev;
      }

      const idSet = new Set(orderedIds);
      const notesById = new Map(prev.map((note) => [note.id, note]));
      const orderedVisibleNotes = orderedIds.map((id) => notesById.get(id)).filter(Boolean);
      const hiddenNotes = prev.filter((note) => !idSet.has(note.id));

      return [...orderedVisibleNotes, ...hiddenNotes];
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: { backgroundColor: '#F4F6FB' },
              headerTintColor: '#1A2138',
              headerShadowVisible: false,
              contentStyle: { backgroundColor: '#F4F6FB' },
              headerTitleStyle: {
                fontWeight: '700',
              },
            }}
          >
            <Stack.Screen name="Home" options={{ title: 'App de Notas' }}>
              {(props) => (
                <HomeScreen
                  {...props}
                  notes={notes}
                  onDelete={handleDelete}
                  onToggleFavorite={handleToggleFavorite}
                  onReorder={handleReorder}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Editor" options={{ title: 'Editor' }}>
              {(props) => <EditorScreen {...props} notes={notes} onSave={handleSave} />}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
