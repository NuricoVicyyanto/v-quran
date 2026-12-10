import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ARABIC_FONT, radius, spacing, typography, SYSTEM_FONT } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';
import type { Ayah, SurahContent } from '@/data/quran';

type AyahCardProps = {
  surah: SurahContent;
  ayah: Ayah;
  arabicSize: number;
  showTranslation: boolean;
  bookmarked: boolean;
  highlighted?: boolean;
  playing?: boolean;
  loadingAudio?: boolean;
  onToggleBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
  onPlay: () => void;
};

type ActionProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  active?: boolean;
};

function Action({ icon, label, onPress, active = false }: ActionProps) {
  const { colors } = useSettings();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.action, { opacity: pressed ? 0.4 : 1 }]}>
      <Ionicons
        name={icon}
        size={17}
        color={active ? colors.primary : colors.textMuted}
      />
    </Pressable>
  );
}

export function AyahCard({
  surah,
  ayah,
  arabicSize,
  showTranslation,
  bookmarked,
  highlighted = false,
  playing = false,
  loadingAudio = false,
  onToggleBookmark,
  onCopy,
  onShare,
  onPlay,
}: AyahCardProps) {
  const { colors } = useSettings();

  return (
    <View
      accessibilityLabel={`Ayat ${ayah.number}`}
      style={[
        styles.container,
        highlighted && { backgroundColor: colors.primarySoft, borderRadius: radius.md },
      ]}>
      <Text
        selectable
        style={[
          styles.arabic,
          {
            color: colors.arabic,
            fontSize: arabicSize,
            lineHeight: arabicSize * 2,
          },
        ]}>
        {ayah.text}{' '}
        <Text
          style={[
            styles.marker,
            { color: colors.textMuted, fontSize: arabicSize * 0.58 },
          ]}>
          {`(${ayah.number})`}
        </Text>
      </Text>

      {showTranslation ? (
        <Text selectable style={[styles.translation, { color: colors.textSecondary }]}>
          {ayah.translation}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Action
          icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
          label={bookmarked ? 'Hapus bookmark' : 'Simpan ayat'}
          onPress={onToggleBookmark}
          active={bookmarked}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Jeda' : 'Putar ayat'}
          hitSlop={8}
          onPress={onPlay}
          style={({ pressed }) => [styles.action, { opacity: pressed ? 0.4 : 1 }]}>
          {loadingAudio ? (
            <ActivityIndicator size="small" color={colors.textMuted} />
          ) : (
            <Ionicons
              name={playing ? 'pause' : 'play'}
              size={17}
              color={playing ? colors.primary : colors.textMuted}
            />
          )}
        </Pressable>
        <Action icon="copy-outline" label="Salin ayat" onPress={onCopy} />
        <Action icon="share-outline" label="Bagikan ayat" onPress={onShare} />
      </View>
    </View>
  );
}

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
  marker: {
    fontFamily: SYSTEM_FONT,
    fontWeight: '500',
  },
  translation: {
    fontSize: typography.subhead,
    lineHeight: 22,
    marginTop: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.md,
    minHeight: 20,
  },
  action: {
    minWidth: 20,
    minHeight: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
