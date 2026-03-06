import { StyleSheet, Text, View } from 'react-native';

export default function EmptyState() {
  return (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyTitle}>No hay notas por mostrar</Text>
      <Text style={styles.emptyText}>Crea una nueva nota para comenzar.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    marginTop: 80,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#1A2138',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyText: {
    marginTop: 6,
    color: '#7A839C',
  },
});
