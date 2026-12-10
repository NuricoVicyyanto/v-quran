import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { LargeTitle } from '@/components/large-title';
import { Screen } from '@/components/screen';
import { Separator } from '@/components/separator';
import { ARABIC_FONT, spacing, typography } from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';

export default function BookmarksScreen() {
  const { colors } = useSettings();
  const { bookmarks, hydrated, removeBookmark, clearBookmarks } = useLibrary();
  const { showToast } = useToast();

  const openBookmark = (surahId: number, ayahNumber: number) => {
    router.push({
      pathname: '/surah/[id]',
      params: { id: String(surahId), ayah: String(ayahNumber) },
    });
  };

  const confirmClear = () => {
    Alert.alert('Hapus semua?', undefined, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void clearBookmarks();
          showToast('Dihapus');
        },
      },
    ]);
  };

  return (
    <Screen>
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => `${item.surahId}:${item.ayahNumber}`}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <LargeTitle
            accessory={
              bookmarks.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Hapus semua"
                  hitSlop={8}
                  onPress={confirmClear}
                  style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
                  <Text style={[styles.clear, { color: colors.danger }]}>Hapus</Text>
                </Pressable>
              ) : undefined
            }>
            Tersimpan
          </LargeTitle>
        }
        ItemSeparatorComponent={() => <Separator />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.surahName} ayat ${item.ayahNumber}`}
            onPress={() => openBookmark(item.surahId, item.ayahNumber)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
            ]}>
            <View style={styles.text}>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                {item.surahName} · {item.ayahNumber}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.arabic, { color: colors.arabic }]}>
                {item.arabic}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.translation, { color: colors.textSecondary }]}>
                {item.translation}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus bookmark"
              hitSlop={10}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                void removeBookmark(item.surahId, item.ayahNumber);
                showToast('Dihapus');
              }}
              style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
              <Ionicons name="bookmark" size={17} color={colors.primary} />
            </Pressable>
          </Pressable>
        )}
        ListEmptyComponent={
          hydrated ? (
            <EmptyState
              icon="bookmark"
              title="Belum ada ayat tersimpan"
              description="Ketuk bookmark saat membaca."
            />
          ) : undefined
        }
        ListFooterComponent={<View style={styles.footer} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.lg,
  },
  clear: {
    fontSize: typography.body,
    fontWeight: '400',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  meta: {
    fontSize: typography.footnote,
    fontWeight: '500',
  },
  arabic: {
    fontFamily: ARABIC_FONT,
    fontSize: 21,
    lineHeight: 34,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: spacing.xs,
  },
  translation: {
    fontSize: typography.subhead - 1,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  footer: {
    height: spacing.xxxl,
  },
});
