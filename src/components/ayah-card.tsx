import { memo } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ARABIC_FONT, radius, spacing, typography, SYSTEM_FONT } from '@/constants/theme';
import { toArabicNumber } from '@/constants/quran';
import { useSettings } from '@/contexts/settings-context';
import type { Ayah } from '@/data/quran';

type AyahCardProps = {
  ayah: Ayah;
  arabicSize: number;
  showTranslation: boolean;
  bookmarked: boolean;
  highlighted?: boolean;
  onLongPress: (ayah: Ayah) => void;
};

export const AyahCard = memo(function AyahCard({
  ayah,
  arabicSize,
  showTranslation,
  bookmarked,
  highlighted = false,
  onLongPress,
}: AyahCardProps) {
  const { colors } = useSettings();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ayat ${ayah.number}`}
      accessibilityHint="Tekan lama untuk menyalin, membagikan, atau menyimpan"
      delayLongPress={350}
      onLongPress={() => onLongPress(ayah)}
      style={({ pressed }) => [
        styles.container,
        highlighted && { backgroundColor: colors.primarySoft, borderRadius: radius.md },
        pressed && { opacity: 0.82 },
      ]}>
      <Text
        style={[
          styles.arabic,
          {
            color: colors.arabic,
            fontSize: arabicSize,
            lineHeight: arabicSize * 2,
          },
        ]}>
        {ayah.text}{' '}
        <Text style={[styles.marker, { fontSize: arabicSize * 0.7 }]}>
          <Text
            style={[
              styles.markerOrnament,
              { color: colors.textMuted, fontSize: arabicSize * 0.56 },
            ]}>
            ﴿
          </Text>
          <Text
            style={[
              styles.markerNumber,
              { color: colors.primary, fontSize: arabicSize * 0.68 },
            ]}>
            {toArabicNumber(ayah.number)}
          </Text>
          <Text
            style={[
              styles.markerOrnament,
              { color: colors.textMuted, fontSize: arabicSize * 0.56 },
            ]}>
            ﴾
          </Text>
        </Text>
      </Text>

      {showTranslation ? (
        <Text style={[styles.translation, { color: colors.textSecondary }]}>
          {ayah.translation}
        </Text>
      ) : null}

      {bookmarked ? (
        <View style={styles.bookmark}>
          <Ionicons name="bookmark" size={12} color={colors.primary} />
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  arabic: {
    fontFamily: ARABIC_FONT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  marker: {},
  markerOrnament: {
    fontFamily: ARABIC_FONT,
  },
  markerNumber: {
    fontFamily: SYSTEM_FONT,
    fontWeight: '500',
  },
  translation: {
    fontSize: typography.subhead,
    lineHeight: 22,
    marginTop: spacing.md,
  },
  bookmark: {
    marginTop: spacing.sm,
    alignItems: 'flex-start',
  },
});
