import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import NoteCard from '../components/NoteCard';
import { FILTER_OPTIONS } from '../utils/constants';

export default function HomeScreen({ notes, onDelete, onToggleFavorite, navigation }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [isGrid, setIsGrid] = useState(true);

  const filteredNotes = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const term = query.trim().toLowerCase();

    return notes.filter((note) => {
      const matchSearch =
        note.title.toLowerCase().includes(term) || note.content.toLowerCase().includes(term);

      const updatedAt = new Date(note.updatedAt).getTime();
      const matchFilter =
        filter === 'all' ||
        (filter === 'favorites' && note.favorite) ||
        (filter === 'today' && updatedAt >= todayStart);

      return matchSearch && matchFilter;
    });
  }, [filter, notes, query]);

  const handleDelete = useCallback(
    (id) => {
      Alert.alert('Eliminar nota', '¿Seguro que quieres eliminar esta nota?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => onDelete(id) },
      ]);
    },
    [onDelete]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <Text style={styles.title}>Mis Notas</Text>
        <Text style={styles.subtitle}>Organiza tus ideas con estilo</Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar por título o contenido"
          placeholderTextColor="#8A8FA3"
          style={styles.searchInput}
        />

        <View style={styles.controlsRow}>
          <View style={styles.filtersRow}>
            {FILTER_OPTIONS.map((option) => (
              <Pressable
                key={option.key}
                onPress={() => setFilter(option.key)}
                style={[styles.filterChip, filter === option.key && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, filter === option.key && styles.filterTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.viewToggle}>
            <Text style={styles.viewLabel}>{isGrid ? 'Grid' : 'Lista'}</Text>
            <Switch value={isGrid} onValueChange={setIsGrid} />
          </View>
        </View>

        <FlatList
          data={filteredNotes}
          key={isGrid ? 'grid' : 'list'}
          numColumns={isGrid ? 2 : 1}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NoteCard
              note={item}
              isGrid={isGrid}
              onOpen={(id) => navigation.navigate('Editor', { noteId: id })}
              onDelete={handleDelete}
              onToggleFavorite={onToggleFavorite}
            />
          )}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={isGrid ? styles.gridRow : undefined}
          ListEmptyComponent={<EmptyState />}
        />

        <Pressable style={styles.fab} onPress={() => navigation.navigate('Editor')}>
          <Text style={styles.fabText}>＋</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#11182F',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: '#11182F',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 14,
    color: '#BDC5D9',
    fontSize: 14,
  },
  searchInput: {
    backgroundColor: '#1A2342',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#2A355D',
  },
  controlsRow: {
    marginTop: 12,
    marginBottom: 8,
    gap: 10,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1A2342',
    borderWidth: 1,
    borderColor: '#2A355D',
  },
  filterChipActive: {
    backgroundColor: '#79A6FF',
    borderColor: '#79A6FF',
  },
  filterText: {
    color: '#D3DAEB',
    fontWeight: '600',
    fontSize: 13,
  },
  filterTextActive: {
    color: '#0E1530',
  },
  viewToggle: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewLabel: {
    color: '#D3DAEB',
    fontWeight: '700',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 90,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#79A6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 32,
    marginTop: -2,
    color: '#0E1530',
    fontWeight: '500',
  },
});
