import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH, radius, spacing, typography } from '@/constants/theme';
import { useSettings } from '@/contexts/settings-context';

type AyahPickerProps = {
  visible: boolean;
  surahName: string;
  ayahCount: number;
  currentAyah: number;
  onSelect: (ayahNumber: number) => void;
  onClose: () => void;
};

const COLUMNS = 6;
const ROW_HEIGHT = 50;

export function AyahPicker({
  visible,
  surahName,
  ayahCount,
  currentAyah,
  onSelect,
  onClose,
}: AyahPickerProps) {
  const { colors } = useSettings();
  const insets = useSafeAreaInsets();
  const ayahs = Array.from({ length: ayahCount }, (_, index) => index + 1);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: insets.bottom + spacing.md,
            },
          ]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Lompat ke ayat</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>{surahName}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              onPress={onClose}
              style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
              <Text style={[styles.close, { color: colors.primary }]}>Tutup</Text>
            </Pressable>
          </View>

          <FlatList
            data={ayahs}
            key={`${surahName}-${visible ? 'open' : 'closed'}`}
            numColumns={COLUMNS}
            keyExtractor={(item) => String(item)}
            initialScrollIndex={Math.max(0, currentAyah - 1)}
            getItemLayout={(_, index) => ({
              length: ROW_HEIGHT,
              offset: ROW_HEIGHT * Math.floor(index / COLUMNS),
              index,
            })}
            columnWrapperStyle={styles.column}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const selected = item === currentAyah;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ayat ${item}`}
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(item)}
                  style={({ pressed }) => [
                    styles.cell,
                    {
                      backgroundColor: selected ? colors.primary : colors.surfaceMuted,
                      opacity: pressed ? 0.6 : 1,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.cellText,
                      { color: selected ? '#FFFFFF' : colors.textSecondary },
                    ]}>
                    {item}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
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
    maxWidth: Math.min(MAX_CONTENT_WIDTH, 560),
    maxHeight: '72%',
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.headline,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: typography.footnote,
    marginTop: 1,
  },
  close: {
    fontSize: typography.body - 1,
    fontWeight: '500',
  },
  grid: {
    paddingBottom: spacing.lg,
  },
  column: {
    gap: spacing.sm + 2,
    marginBottom: spacing.sm + 2,
  },
  cell: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: '14%',
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: typography.footnote,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
