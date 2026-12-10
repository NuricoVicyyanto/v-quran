import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { LargeTitle } from '@/components/large-title';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { Separator } from '@/components/separator';
import { ARABIC_FONT, spacing, typography } from '@/constants/theme';
import { useLibrary, type Bookmark } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

const bookmarkKey = (surahId: number, ayahNumber: number) => `${surahId}:${ayahNumber}`;

export default function BookmarksScreen() {
  const { colors } = useSettings();
  const { bookmarks, hydrated, removeBookmark, removeBookmarks } = useLibrary();
  const { showToast } = useToast();

  const [selecting, setSelecting] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const listRef = useRef<FlatList<Bookmark>>(null);
  const scrollToOffset = useCallback((offset: number) => {
    listRef.current?.scrollToOffset({ offset, animated: false });
  }, []);
  const {
    scrollY,
    contentHeight,
    viewportHeight,
    onScroll,
    onContentSizeChange,
    onLayout,
  } = useMiniScrollbar();

  const openBookmark = (surahId: number, ayahNumber: number) => {
    router.push({
      pathname: '/surah/[id]',
      params: { id: String(surahId), ayah: String(ayahNumber) },
    });
  };

  const toggleSelectionMode = () => {
    void Haptics.selectionAsync();
    setSelecting((current) => !current);
    setSelectedKeys(new Set());
  };

  const toggleSelected = (surahId: number, ayahNumber: number) => {
    void Haptics.selectionAsync();
    const key = bookmarkKey(surahId, ayahNumber);
    setSelectedKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const deleteSelected = () => {
    if (selectedKeys.size === 0) return;

    Alert.alert(`Hapus ${selectedKeys.size} ayat?`, undefined, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          const items = bookmarks
            .filter((bookmark) =>
              selectedKeys.has(bookmarkKey(bookmark.surahId, bookmark.ayahNumber)),
            )
            .map((bookmark) => ({
              surahId: bookmark.surahId,
              ayahNumber: bookmark.ayahNumber,
            }));

          void removeBookmarks(items).then(() => {
            setSelecting(false);
            setSelectedKeys(new Set());
            showToast('Dihapus');
          });
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.body}>
        <View style={styles.list}>
          <FlatList
            ref={listRef}
            data={bookmarks}
            keyExtractor={(item) => bookmarkKey(item.surahId, item.ayahNumber)}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            onContentSizeChange={onContentSizeChange}
            onLayout={onLayout}
            scrollEventThrottle={16}
            ListHeaderComponent={
            <LargeTitle
              accessory={
                bookmarks.length > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={selecting ? 'Batal pilih' : 'Pilih ayat'}
                    hitSlop={8}
                    onPress={toggleSelectionMode}
                    style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
                    <Text style={[styles.headerAction, { color: colors.primary }]}>
                      {selecting ? 'Batal' : 'Pilih'}
                    </Text>
                  </Pressable>
                ) : undefined
              }>
              Tersimpan
            </LargeTitle>
          }
          ItemSeparatorComponent={() => <Separator />}
          renderItem={({ item }) => {
            const key = bookmarkKey(item.surahId, item.ayahNumber);
            const selected = selectedKeys.has(key);

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.surahName} ayat ${item.ayahNumber}`}
                accessibilityState={selecting ? { selected } : undefined}
                onPress={() => {
                  if (selecting) toggleSelected(item.surahId, item.ayahNumber);
                  else openBookmark(item.surahId, item.ayahNumber);
                }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: selected
                      ? colors.primarySoft
                      : pressed
                        ? colors.surfaceMuted
                        : 'transparent',
                  },
                ]}>
                {selecting ? (
                  <View
                    style={[
                      styles.check,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected ? colors.primary : 'transparent',
                      },
                    ]}>
                    {selected ? (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    ) : null}
                  </View>
                ) : null}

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

                {!selecting ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Hapus bookmark"
                    hitSlop={10}
                    onPress={(event) => {
                      event.stopPropagation();
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      void removeBookmark(item.surahId, item.ayahNumber);
                      showToast('Dihapus');
                    }}
                    style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
                    <Ionicons name="bookmark" size={17} color={colors.primary} />
                  </Pressable>
                ) : null}
              </Pressable>
            );
          }}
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
          <MiniScrollbar
            scrollY={scrollY}
            contentHeight={contentHeight}
            viewportHeight={viewportHeight}
            onScrollTo={scrollToOffset}
          />
        </View>

        {selecting && selectedKeys.size > 0 ? (
          <View
            style={[
              styles.selectionBar,
              { backgroundColor: colors.tabBar, borderTopColor: colors.border },
            ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus ayat terpilih"
              onPress={deleteSelected}
              style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })}>
              <Text style={[styles.barAction, { color: colors.danger }]}>
                Hapus ({selectedKeys.size})
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing.lg,
  },
  headerAction: {
    fontSize: typography.body,
    fontWeight: '400',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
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
  selectionBar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  barAction: {
    fontSize: typography.body - 1,
    fontWeight: '500',
  },
});
