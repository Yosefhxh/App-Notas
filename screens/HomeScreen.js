import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../components/EmptyState';
import NoteCard from '../components/NoteCard';
import { FILTER_OPTIONS } from '../utils/constants';

function plainText(value) {
  return (value || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function HomeScreen({ notes, onDelete, onToggleFavorite, onReorder, navigation }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [isGrid, setIsGrid] = useState(true);

  const filteredNotes = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const term = query.trim().toLowerCase();

    return notes.filter((note) => {
      const normalizedContent = plainText(note.content).toLowerCase();
      const matchSearch =
        note.title.toLowerCase().includes(term) || normalizedContent.includes(term);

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

  const handleQuickActions = useCallback(
    (note, onStartDrag) => {
      const actions = [
        {
          text: note.favorite ? 'Quitar favorita' : 'Marcar favorita',
          onPress: () => onToggleFavorite(note.id),
        },
        {
          text: 'Editar',
          onPress: () => navigation.navigate('Editor', { noteId: note.id }),
        },
      ];

      if (onStartDrag) {
        actions.push({
          text: 'Mover',
          onPress: onStartDrag,
        });
      }

      actions.push(
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => handleDelete(note.id),
        },
        { text: 'Cancelar', style: 'cancel' }
      );

      Alert.alert('Acciones rápidas', note.title || 'Sin título', actions);
    },
    [handleDelete, navigation, onToggleFavorite]
  );

  const canReorder = filter === 'all' && !query.trim();

  const renderNoteItem = useCallback(
    ({ item, drag, isActive }) => (
      <View style={isGrid ? styles.gridItem : undefined}>
        <NoteCard
          note={item}
          isGrid={isGrid}
          isActive={Boolean(isActive)}
          onOpen={(id) => navigation.navigate('Editor', { noteId: id })}
          onDelete={handleDelete}
          onToggleFavorite={onToggleFavorite}
          onShowQuickActions={() => handleQuickActions(item)}
          onStartDrag={canReorder ? drag : undefined}
        />
      </View>
    ),
    [canReorder, handleDelete, handleQuickActions, isGrid, navigation, onToggleFavorite]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Text style={styles.title}>Mis Notas</Text>
        <Text style={styles.subtitle}>Simple, rápido y enfocado</Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar por título o contenido"
          placeholderTextColor="#9AA1B6"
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
            <Switch
              value={isGrid}
              onValueChange={setIsGrid}
              trackColor={{ false: '#CCD1E0', true: '#B8C8FF' }}
              thumbColor={isGrid ? '#2D3B68' : '#F6F7FB'}
            />
          </View>
        </View>

        {canReorder ? (
          <DraggableFlatList
            key={isGrid ? 'drag-grid' : 'drag-list'}
            data={filteredNotes}
            numColumns={isGrid ? 2 : 1}
            keyExtractor={(item) => item.id}
            renderItem={renderNoteItem}
            onDragEnd={({ data }) => onReorder(data.map((item) => item.id))}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={isGrid ? styles.gridRow : undefined}
            ListEmptyComponent={<EmptyState />}
            activationDistance={2}
          />
        ) : (
          <FlatList
            data={filteredNotes}
            key={isGrid ? 'grid' : 'list'}
            numColumns={isGrid ? 2 : 1}
            keyExtractor={(item) => item.id}
            renderItem={renderNoteItem}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={isGrid ? styles.gridRow : undefined}
            ListEmptyComponent={<EmptyState />}
          />
        )}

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
    backgroundColor: '#F4F6FB',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: '#F4F6FB',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A2138',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 14,
    color: '#707A98',
    fontSize: 14,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#22283B',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#DFE3EF',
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E6F2',
  },
  filterChipActive: {
    backgroundColor: '#1E2B52',
    borderColor: '#1E2B52',
  },
  filterText: {
    color: '#59617B',
    fontWeight: '600',
    fontSize: 13,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  viewToggle: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewLabel: {
    color: '#5A637E',
    fontWeight: '700',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 90,
  },
  gridRow: {
    marginHorizontal: -4,
  },
  gridItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1E2B52',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 32,
    marginTop: -2,
    color: '#FFFFFF',
    fontWeight: '500',
  },
});
