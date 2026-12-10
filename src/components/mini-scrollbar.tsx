import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { useSettings } from '@/contexts/settings-context';

type MiniScrollbarProps = {
  scrollY: Animated.Value;
  contentHeight: number;
  viewportHeight: number;
  topOffset?: number;
  onScrollTo: (offset: number) => void;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function MiniScrollbar({
  scrollY,
  contentHeight,
  viewportHeight,
  topOffset = 8,
  onScrollTo,
}: MiniScrollbarProps) {
  const { colors } = useSettings();
  const offsetRef = useRef(0);
  const startTopRef = useRef(0);

  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      offsetRef.current = value;
    });
    return () => scrollY.removeListener(id);
  }, [scrollY]);

  const trackHeight = Math.max(0, viewportHeight - topOffset - 8);
  const scrollRange = Math.max(1, contentHeight - viewportHeight);
  const thumbHeight = Math.max(24, (viewportHeight / Math.max(1, contentHeight)) * trackHeight);
  const maxTranslate = Math.max(0, trackHeight - thumbHeight);

  const startPageYRef = useRef(0);

  const handleResponderGrant = (event: GestureResponderEvent) => {
    startPageYRef.current = event.nativeEvent.pageY;
    startTopRef.current = clamp(
      (offsetRef.current / scrollRange) * maxTranslate,
      0,
      maxTranslate,
    );
  };

  const handleResponderMove = (event: GestureResponderEvent) => {
    const dy = event.nativeEvent.pageY - startPageYRef.current;
    const nextTop = clamp(startTopRef.current + dy, 0, maxTranslate);
    onScrollTo((nextTop / Math.max(1, maxTranslate)) * scrollRange);
  };

  if (contentHeight <= viewportHeight + 8 || trackHeight < 24 || maxTranslate <= 0) {
    return null;
  }

  const translateY = scrollY.interpolate({
    inputRange: [0, scrollRange],
    outputRange: [0, maxTranslate],
    extrapolate: 'clamp',
  });

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel="Scrollbar"
      onStartShouldSetResponder={() => true}
      onResponderGrant={handleResponderGrant}
      onResponderMove={handleResponderMove}
      onResponderTerminationRequest={() => false}
      style={[styles.hitArea, { top: topOffset, height: trackHeight }]}>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.thumb,
            {
              height: thumbHeight,
              backgroundColor: colors.textMuted,
              transform: [{ translateY }],
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    position: 'absolute',
    right: 0,
    width: 18,
    alignItems: 'center',
  },
  track: {
    width: 3,
    height: '100%',
  },
  thumb: {
    width: 3,
    borderRadius: 1.5,
    opacity: 0.45,
  },
});
