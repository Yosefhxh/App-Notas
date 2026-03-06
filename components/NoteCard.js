import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, Swipeable } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { formatDate } from '../utils/formatDate';

const DOUBLE_TAP_DELAY = 230;
const DRAG_MOVE_THRESHOLD = 4;
const QUICK_ACTION_DELAY_AFTER_LONG_PRESS = 260;

function isValidImageUrl(value) {
  return /^(https?:\/\/|file:\/\/|content:\/\/|ph:\/\/|assets-library:\/\/|data:image\/)/i.test(
    value || ''
  );
}

function extractImageFromHtml(html) {
  const match = (html || '').match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || '';
}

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

export default function NoteCard({
  note,
  isGrid,
  isActive,
  onOpen,
  onDelete,
  onToggleFavorite,
  onShowQuickActions,
  onStartDrag,
}) {
  const singleTapTimeout = useRef(null);
  const quickActionTimeout = useRef(null);
  const lastTapAt = useRef(0);
  const suppressNextPress = useRef(false);
  const isLongPressActive = useRef(false);
  const didStartDrag = useRef(false);
  const pressStart = useRef({ x: 0, y: 0 });
  const [zoomVisible, setZoomVisible] = useState(false);
  const inlineImageFromContent = useMemo(() => extractImageFromHtml(note.content), [note.content]);
  const imageUri = useMemo(
    () => {
      const source = note.imageUrl?.trim() || inlineImageFromContent?.trim() || '';
      return isValidImageUrl(source) ? source : '';
    },
    [inlineImageFromContent, note.imageUrl]
  );
  const previewContent = useMemo(() => plainText(note.content), [note.content]);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  useEffect(
    () => () => {
      if (singleTapTimeout.current) {
        clearTimeout(singleTapTimeout.current);
      }

      if (quickActionTimeout.current) {
        clearTimeout(quickActionTimeout.current);
      }
    },
    []
  );

  const pinchGesture = Gesture.Pinch()
    .onUpdate((event) => {
      const next = Math.max(1, Math.min(4, savedScale.value * event.scale));
      scale.value = next;
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value < 1.05) {
        savedScale.value = 1;
        scale.value = withTiming(1);
      }
    });

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleCardPress = () => {
    if (suppressNextPress.current) {
      suppressNextPress.current = false;
      return;
    }

    const now = Date.now();
    const isDoubleTap = now - lastTapAt.current <= DOUBLE_TAP_DELAY;

    if (isDoubleTap) {
      if (singleTapTimeout.current) {
        clearTimeout(singleTapTimeout.current);
      }
      singleTapTimeout.current = null;
      lastTapAt.current = 0;
      onToggleFavorite(note.id);
      return;
    }

    lastTapAt.current = now;
    singleTapTimeout.current = setTimeout(() => {
      onOpen(note.id);
      singleTapTimeout.current = null;
    }, DOUBLE_TAP_DELAY);
  };

  const handlePressIn = (event) => {
    const { pageX, pageY } = event.nativeEvent;
    pressStart.current = { x: pageX, y: pageY };
    isLongPressActive.current = false;
    didStartDrag.current = false;
  };

  const handlePressMove = (event) => {
    if (!isLongPressActive.current || !onStartDrag || didStartDrag.current) {
      return;
    }

    const { pageX, pageY } = event.nativeEvent;
    const dx = pageX - pressStart.current.x;
    const dy = pageY - pressStart.current.y;
    const distance = Math.hypot(dx, dy);

    if (distance >= DRAG_MOVE_THRESHOLD) {
      didStartDrag.current = true;
      suppressNextPress.current = true;

      if (quickActionTimeout.current) {
        clearTimeout(quickActionTimeout.current);
        quickActionTimeout.current = null;
      }

      onStartDrag();
    }
  };

  const handlePressOut = () => {
    isLongPressActive.current = false;

    if (quickActionTimeout.current) {
      clearTimeout(quickActionTimeout.current);
      quickActionTimeout.current = null;
    }
  };

  const handleCardLongPress = () => {
    isLongPressActive.current = true;
    suppressNextPress.current = true;

    if (!onStartDrag) {
      onShowQuickActions?.();
      return;
    }

    quickActionTimeout.current = setTimeout(() => {
      if (!didStartDrag.current) {
        onShowQuickActions?.();
      }
    }, QUICK_ACTION_DELAY_AFTER_LONG_PRESS);
  };

  const closeZoom = () => {
    setZoomVisible(false);
    savedScale.value = 1;
    scale.value = withTiming(1);
  };

  const renderRightActions = () => (
    <Pressable style={styles.swipeDeleteAction} onPress={() => onDelete(note.id)}>
      <Text style={styles.swipeDeleteText}>Eliminar</Text>
    </Pressable>
  );

  return (
    <>
      <Swipeable overshootRight={false} renderRightActions={renderRightActions}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: note.color },
            isGrid ? styles.cardGrid : styles.cardList,
            isActive && styles.cardActive,
          ]}
          onPress={handleCardPress}
          onPressIn={handlePressIn}
          onPressMove={handlePressMove}
          onPressOut={handlePressOut}
          onLongPress={handleCardLongPress}
          delayLongPress={220}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {note.title || 'Sin título'}
            </Text>
            <View style={styles.headerActions}>
              <Pressable onPress={() => onToggleFavorite(note.id)} hitSlop={8}>
                <Text style={styles.favorite}>{note.favorite ? '★' : '☆'}</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.cardContent} numberOfLines={isGrid ? 4 : 2}>
            {previewContent || 'Escribe algo increíble...'}
          </Text>

          {imageUri ? (
            <Pressable onPress={() => setZoomVisible(true)} style={styles.imagePreviewWrap}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
              <Text style={styles.imageHint}>Pinch para zoom</Text>
            </Pressable>
          ) : null}

          <View style={styles.cardFooter}>
            <Text style={styles.cardDate}>{formatDate(note.updatedAt)}</Text>
            <Pressable onPress={() => onDelete(note.id)}>
              <Text style={styles.deleteText}>Eliminar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Swipeable>

      <Modal visible={zoomVisible} transparent animationType="fade" onRequestClose={closeZoom}>
        <View style={styles.zoomBackdrop}>
          <Pressable style={styles.zoomCloseButton} onPress={closeZoom}>
            <Text style={styles.zoomCloseText}>Cerrar</Text>
          </Pressable>

          <GestureDetector gesture={pinchGesture}>
            <Animated.Image source={{ uri: imageUri }} style={[styles.zoomImage, zoomStyle]} />
          </GestureDetector>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EAF2',
  },
  cardActive: {
    opacity: 0.9,
  },
  cardGrid: {
    width: '100%',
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#171A24',
    flex: 1,
    marginRight: 8,
  },
  favorite: {
    fontSize: 19,
    color: '#FF9D00',
  },
  cardContent: {
    color: '#4C5267',
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  cardFooter: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDate: {
    color: '#7A839C',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteText: {
    color: '#CB3D57',
    fontWeight: '600',
    fontSize: 12,
  },
  swipeDeleteAction: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#C73652',
    justifyContent: 'center',
    alignItems: 'center',
    width: 88,
  },
  swipeDeleteText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  imagePreviewWrap: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E6F0',
  },
  imagePreview: {
    width: '100%',
    height: 100,
    backgroundColor: '#E8ECF6',
  },
  imageHint: {
    position: 'absolute',
    right: 8,
    bottom: 6,
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    backgroundColor: 'rgba(17, 24, 47, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  zoomImage: {
    width: '100%',
    height: 380,
  },
  zoomCloseButton: {
    position: 'absolute',
    top: 58,
    right: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    zIndex: 2,
  },
  zoomCloseText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
