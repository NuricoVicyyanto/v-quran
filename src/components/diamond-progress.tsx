import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Rect } from 'react-native-svg';

import { useSettings } from '@/contexts/settings-context';

type DiamondProgressProps = {
  size?: number;
  badgeSize?: number;
  cornerRadius?: number;
  progress: number;
  children: ReactNode;
};

export function DiamondProgress({
  size = 44,
  badgeSize = 28,
  cornerRadius = 6,
  progress,
  children,
}: DiamondProgressProps) {
  const { colors } = useSettings();
  const offset = (size - badgeSize) / 2;
  const center = size / 2;
  const clamped = Math.min(1, Math.max(0, progress));
  const perimeter =
    4 * (badgeSize - 2 * cornerRadius) + 2 * Math.PI * cornerRadius;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.badge,
          {
            width: badgeSize,
            height: badgeSize,
            borderRadius: cornerRadius,
            backgroundColor: colors.surfaceMuted,
          },
        ]}>
        {children}
      </View>

      <Svg
        width={size}
        height={size}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}>
        <G rotation={45} origin={`${center}, ${center}`}>
          <Rect
            x={offset}
            y={offset}
            width={badgeSize}
            height={badgeSize}
            rx={cornerRadius}
            fill="none"
            stroke={colors.border}
            strokeWidth={1.2}
            strokeOpacity={0.35}
          />
          {clamped > 0 ? (
            <Rect
              x={offset}
              y={offset}
              width={badgeSize}
              height={badgeSize}
              rx={cornerRadius}
              fill="none"
              stroke={colors.primary}
              strokeWidth={1.4}
              strokeOpacity={0.8}
              strokeLinecap="round"
              strokeDasharray={`${perimeter} ${perimeter}`}
              strokeDashoffset={perimeter * (1 - clamped)}
            />
          ) : null}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
});
