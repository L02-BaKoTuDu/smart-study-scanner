import { useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { DraftImageRef, StoredImageRef } from '../../../core/contracts/images';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { ActionButton } from '../../../shared/ui/Feedback';
import { IconButton } from '../../../shared/ui/IconButton';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { Screen } from '../../../shared/ui/Screen';
import { colors, type } from '../../../shared/theme/tokens';

const reset = { scale: 1, x: 0, y: 0 };
type Transform = typeof reset;
type Size = { width: number; height: number };

export function DocumentZoom({ image, images, onClose }: { image: DraftImageRef | StoredImageRef; images: ReadableImages; onClose(): void }) {
  const { bottom } = useSafeAreaInsets();
  const [box, setBox] = useState<Size>({ width: 0, height: 0 });
  const [transform, renderTransform] = useState(reset);
  const current = useRef(reset);
  const ratio = Math.min(box.width / image.width, box.height / image.height);
  const width = image.width * ratio, height = image.height * ratio;
  const apply = useMemo(() => (next: Transform) => {
    const scale = Math.max(1, Math.min(4, next.scale));
    const xMax = Math.max(0, (width * scale - box.width) / 2);
    const yMax = Math.max(0, (height * scale - box.height) / 2);
    const adjusted = { scale, x: Math.max(-xMax, Math.min(xMax, next.x)), y: Math.max(-yMax, Math.min(yMax, next.y)) };
    current.current = adjusted;
    renderTransform(adjusted);
  }, [box.width, box.height, width, height]);
  const gesture = useMemo(() => {
    const pinch = Gesture.Pinch().runOnJS(true).onChange(event => {
      const value = current.current;
      apply({ ...value, scale: value.scale * event.scaleChange });
    });
    const pan = Gesture.Pan().maxPointers(1).runOnJS(true).onChange(event => {
      const value = current.current;
      apply({ ...value, x: value.x + event.changeX, y: value.y + event.changeY });
    });
    return Gesture.Simultaneous(pinch, pan);
  }, [apply]);
  return <Modal animationType="fade" onRequestClose={onClose}>
    <GestureHandlerRootView style={s.fill}><Screen>
      <View style={s.header}><IconButton name="back" label="Back to Preview" onPress={onClose} /><Text accessibilityRole="header" style={s.title}>Zoom photo</Text></View>
      <GestureDetector gesture={gesture}><View collapsable={false} style={s.viewport} onLayout={event => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
        current.current = reset;
        renderTransform(reset);
      }}>
        {ratio > 0 && <PrivateImage image={image} reader={images} fit="contain" style={{ width, height, transform: [
          { translateX: transform.x }, { translateY: transform.y }, { scale: transform.scale },
        ] }} />}
      </View></GestureDetector>
      <View style={[s.controls, { paddingBottom: Math.max(bottom, 12) }]}>
        <ActionButton label="Zoom out" disabled={transform.scale <= 1} onPress={() => apply({ ...transform, scale: transform.scale - 0.5 })} />
        <ActionButton label="Zoom in" disabled={transform.scale >= 4} onPress={() => apply({ ...transform, scale: transform.scale + 0.5 })} />
        <ActionButton label="Reset zoom" onPress={() => apply(reset)} />
      </View>
    </Screen></GestureHandlerRootView>
  </Modal>;
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8 },
  title: { ...type.compact, color: colors.text, flex: 1 },
  viewport: { flex: 1, overflow: 'hidden', backgroundColor: colors.muted, justifyContent: 'center', alignItems: 'center' },
  controls: { padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
