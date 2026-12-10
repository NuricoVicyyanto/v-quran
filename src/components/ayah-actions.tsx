import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH, radius, spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';
import type { Ayah } from '@/data/quran';

type AyahActionsProps = {
  ayah: Ayah | null;
  surahName: string;
  bookmarked: boolean;
  onClose: () => void;
  onBookmark: () => void;
  onCopy: () => void;
  onShare: () => void;
};

type ActionRowProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
};

function ActionRow({ icon, label, onPress }: ActionRowProps) {
  const { colors } = useSettings();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionRow,
        { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
      ]}>
      <View style={[styles.actionIcon, { backgroundColor: colors.surfaceMuted }]}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={[styles.actionLabel, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function AyahActions({
  ayah,
  surahName,
  bookmarked,
  onClose,
  onBookmark,
  onCopy,
  onShare,
}: AyahActionsProps) {
  const { colors } = useSettings();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={ayah !== null}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />

        <Pressable
          onPress={() => undefined}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: insets.bottom + spacing.md,
            },
          ]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <Text style={[styles.title, { color: colors.textMuted }]}>
            {surahName} · {ayah?.number}
          </Text>

          <ActionRow
            icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
            label={bookmarked ? 'Hapus dari tersimpan' : 'Simpan ayat'}
            onPress={() => {
              onBookmark();
              onClose();
            }}
          />
          <ActionRow
            icon="copy-outline"
            label="Salin ayat"
            onPress={() => {
              onCopy();
              onClose();
            }}
          />
          <ActionRow
            icon="share-outline"
            label="Bagikan ayat"
            onPress={() => {
              onShare();
              onClose();
            }}
          />

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.cancel,
              { borderTopColor: colors.border, opacity: pressed ? 0.4 : 1 },
            ]}>
            <Text style={[styles.cancelText, { color: colors.primary }]}>Batal</Text>
          </Pressable>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.footnote,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: typography.body - 1,
    fontWeight: '500',
  },
  cancel: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: typography.body,
    fontWeight: '600',
  },
});
