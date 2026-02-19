import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '../utils/formatDate';

export default function NoteCard({ note, isGrid, onOpen, onDelete, onToggleFavorite }) {
  return (
    <Pressable
      style={[styles.card, { backgroundColor: note.color }, isGrid ? styles.cardGrid : styles.cardList]}
      onPress={() => onOpen(note.id)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {note.title || 'Sin título'}
        </Text>
        <Pressable onPress={() => onToggleFavorite(note.id)} hitSlop={8}>
          <Text style={styles.favorite}>{note.favorite ? '★' : '☆'}</Text>
        </Pressable>
      </View>

      <Text style={styles.cardContent} numberOfLines={isGrid ? 4 : 2}>
        {note.content || 'Escribe algo increíble...'}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>{formatDate(note.updatedAt)}</Text>
        <Pressable onPress={() => onDelete(note.id)}>
          <Text style={styles.deleteText}>Eliminar</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  cardGrid: {
    width: '48.5%',
    minHeight: 164,
  },
  cardList: {
    width: '100%',
    minHeight: 130,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1B1F30',
    flex: 1,
    marginRight: 8,
  },
  favorite: {
    fontSize: 20,
    color: '#FF8A00',
  },
  cardContent: {
    color: '#2E334A',
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  cardFooter: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDate: {
    color: '#505875',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteText: {
    color: '#D12858',
    fontWeight: '700',
    fontSize: 12,
  },
});
