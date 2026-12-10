import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ARABIC_FONT, spacing, typography } from '@/constants/theme';
import type { Surah } from '@/data/quran';
import { useSettings } from '@/contexts/settings-context';

type SurahListItemProps = {
  surah: Surah;
  onPress: () => void;
  compact?: boolean;
};

export function SurahListItem({ surah, onPress, compact = false }: SurahListItemProps) {
  const { colors } = useSettings();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Surah ${surah.name}, ${surah.ayahCount} ayat`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        compact && styles.compact,
        { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
      ]}>
      <Text style={[styles.number, { color: colors.textMuted }]}>{surah.id}</Text>

      <View style={styles.main}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {surah.name}
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
          {surah.meaning} · {surah.ayahCount} ayat
        </Text>
      </View>

      <Text style={[styles.arabic, { color: colors.text }]} numberOfLines={1}>
        {surah.arabicName}
      </Text>
      <Ionicons name="chevron-forward" size={13} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 58,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
  },
  compact: {
    minHeight: 52,
  },
  number: {
    width: 26,
    fontSize: typography.subhead,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
  },
  main: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: typography.headline,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  meta: {
    fontSize: typography.footnote,
    marginTop: 1,
  },
  arabic: {
    fontFamily: ARABIC_FONT,
    fontSize: 20,
    lineHeight: 30,
    writingDirection: 'rtl',
  },
});
